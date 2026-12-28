import {
  answerLocally,
  knowledgeDocument,
  willKnowledge,
  type AgentHistoryTurn,
  type AgentPayload,
} from '../../src/data/willKnowledge';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 15;
const MAX_CHARS = 500;
const MAX_HISTORY_TURNS = 6;
const MAX_HISTORY_CHARS = 600;
const REQUEST_TIMEOUT_MS = 8000;
const GEMINI_TIMEOUT_MS = 4500;
const FUNCTION_BUDGET_MS = 9500;
const MIN_PROVIDER_TIMEOUT_MS = 1200;
const hits = new Map<string, number[]>();

type NetlifyEvent = {
  httpMethod?: string;
  headers?: Record<string, string | undefined>;
  body?: string | null;
};

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

const VALID_CARD_KINDS = new Set(['role-fit', 'design-system', 'career', 'figma-agents', 'caregiver', 'contact']);

const ALLOWED_EXTERNAL_HREFS = new Set([
  `mailto:${willKnowledge.identity.email}`,
  willKnowledge.identity.linkedin,
  willKnowledge.identity.github,
]);

const ALLOWED_WORK_HREFS = new Set([
  '/work/cross-platform-design-system/',
  '/work/figma-code-connect-agents/',
  '/work/caregiver-app-foundation/',
]);

const GEMINI_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    traces: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', enum: ['ds', 'figma', 'career', 'caregiver', 'contact'] },
          label: { type: 'string' },
          detail: { type: 'string' },
        },
        required: ['id', 'label', 'detail'],
      },
    },
    answer: { type: 'string' },
    card: {
      type: 'object',
      properties: {
        kind: {
          type: 'string',
          enum: ['role-fit', 'design-system', 'career', 'figma-agents', 'caregiver', 'contact'],
        },
        title: { type: 'string' },
        rows: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              label: { type: 'string' },
              value: { type: 'string' },
              href: { type: 'string' },
            },
            required: ['label', 'value'],
          },
        },
      },
      required: ['kind', 'title', 'rows'],
    },
    followUps: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['traces', 'answer', 'followUps'],
};

function env(name: string) {
  return (process.env[name] || '').trim();
}

function json(status: number, body: unknown, extraHeaders: Record<string, string> = {}) {
  return {
    statusCode: status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  };
}

class ProviderHttpError extends Error {
  status: number;
  code: string;

  constructor(provider: string, status: number, code = '') {
    super(`${provider} request failed (${status}${code ? `: ${code}` : ''})`);
    this.status = status;
    this.code = code;
  }
}

async function readProviderErrorCode(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: { code?: string; type?: string } };
    return data?.error?.code || data?.error?.type || '';
  } catch {
    return '';
  }
}

function clientIp(headers: Record<string, string | undefined> = {}) {
  const forwarded = headers['x-nf-client-connection-ip'] || headers['x-forwarded-for'] || headers['client-ip'];
  return (forwarded || 'unknown').split(',')[0].trim();
}

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

type Provider = 'gemini' | 'openai' | 'anthropic' | 'xai';

function configuredProviders(): Provider[] {
  const providers: Provider[] = [];
  if (env('GEMINI_API_KEY')) providers.push('gemini');
  if (env('OPENAI_API_KEY')) providers.push('openai');
  if (env('ANTHROPIC_API_KEY')) providers.push('anthropic');
  if (env('XAI_API_KEY')) providers.push('xai');
  return providers;
}

function sanitizeHistory(raw: unknown): AgentHistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  const turns: AgentHistoryTurn[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const record = item as { question?: unknown; answer?: unknown };
    if (typeof record.question !== 'string' || typeof record.answer !== 'string') continue;
    const question = record.question.trim().slice(0, MAX_CHARS);
    const answer = record.answer.trim().slice(0, MAX_HISTORY_CHARS);
    if (question && answer) {
      turns.push({ question, answer });
    }
  }
  return turns.slice(-MAX_HISTORY_TURNS);
}

function buildMessages(question: string, history: AgentHistoryTurn[]): ChatMessage[] {
  const messages: ChatMessage[] = [];
  for (const turn of history) {
    messages.push({ role: 'user', content: turn.question });
    messages.push({ role: 'assistant', content: turn.answer });
  }
  messages.push({ role: 'user', content: question });
  return messages;
}

function sanitizeHref(href: unknown): string | undefined {
  if (typeof href !== 'string') return undefined;
  const trimmed = href.trim();
  if (ALLOWED_WORK_HREFS.has(trimmed) || ALLOWED_EXTERNAL_HREFS.has(trimmed)) {
    return trimmed;
  }
  return undefined;
}

function systemPrompt() {
  return [
    'You are the portfolio agent for Will Smith.',
    'Answer the exact question the user asked first, directly and concisely (usually 2 to 4 plain-spoken sentences).',
    'Use prior conversation turns to resolve follow-ups naturally, and avoid repeating bio boilerplate already shared in earlier turns.',
    'Answer strictly from the verified knowledge below. If a question asks about anything not covered (such as salary, unlisted technologies, personal details, or unrelated trivia), say plainly that you do not have a verified fact for that and suggest emailing Will at lwilsonsmith@gmail.com if it is a hiring or project inquiry.',
    'Never invent metrics, technologies, employers, dates, or ownership claims.',
    'Never call Will the sole owner of the shared design system.',
    'Describe AI work as directing agents. Do not name a specific coding-agent product.',
    'Never mention Chromatic, and keep Will’s current employer generic as a connected health platform rather than naming a company.',
    'Write like an engineer: clear, direct prose. Do not use the word "contract", corporate buzzwords, or em-dashes.',
    'Use present tense for current work and past tense for past roles.',
    'Return JSON only with keys: traces, answer, card, followUps.',
    'traces: array of 0 to 3 {id, label, detail} using only ids from ds, figma, career, caregiver, contact that actually informed the answer (empty array for greetings or out-of-scope questions).',
    'card: null or {kind, title, rows} where kind is one of role-fit, design-system, career, figma-agents, caregiver, contact, and rows are 1 to 4 {label, value, href?}. Omit card (null) for greetings, short follow-ups, or when it would repeat a card from the previous turn. Only use href values from the verified links below.',
    'followUps: array of 2 short, specific follow-up questions (each under 60 characters) relevant to what the user just asked.',
    '',
    knowledgeDocument(),
  ].join('\n');
}

function parseModelJson(text: string): Omit<AgentPayload, 'mode'> | null {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const parsed = JSON.parse(text.slice(start, end + 1)) as Partial<Omit<AgentPayload, 'mode'>>;
    if (!parsed || typeof parsed.answer !== 'string' || !parsed.answer.trim()) {
      return null;
    }
    const traces = Array.isArray(parsed.traces)
      ? parsed.traces
          .filter(
            (t): t is AgentPayload['traces'][number] =>
              Boolean(t && typeof t.id === 'string' && typeof t.label === 'string' && typeof t.detail === 'string'),
          )
          .slice(0, 6)
      : [];

    let card: AgentPayload['card'] = null;
    if (
      parsed.card &&
      typeof parsed.card.title === 'string' &&
      VALID_CARD_KINDS.has(parsed.card.kind) &&
      Array.isArray(parsed.card.rows)
    ) {
      const rows = parsed.card.rows
        .filter((r) => Boolean(r && typeof r.label === 'string' && typeof r.value === 'string'))
        .map((r) => {
          const href = sanitizeHref(r.href);
          return {
            label: r.label,
            value: r.value,
            ...(href ? { href } : {}),
          };
        })
        .slice(0, 6);
      if (rows.length > 0) {
        card = { kind: parsed.card.kind, title: parsed.card.title, rows };
      }
    }

    const followUps = Array.isArray(parsed.followUps)
      ? parsed.followUps
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0 && item.trim().length <= 80)
          .map((item) => item.trim())
          .slice(0, 3)
      : undefined;

    return {
      traces,
      answer: parsed.answer.trim(),
      card,
      ...(followUps && followUps.length > 0 ? { followUps } : {}),
    };
  } catch {
    return null;
  }
}

function remainingTimeout(startedAt: number, preferred: number) {
  const left = FUNCTION_BUDGET_MS - (Date.now() - startedAt);
  if (left < MIN_PROVIDER_TIMEOUT_MS) return 0;
  return Math.max(MIN_PROVIDER_TIMEOUT_MS, Math.min(preferred, left));
}

async function askOpenAI(question: string, history: AgentHistoryTurn[], timeoutMs: number) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      authorization: `Bearer ${env('OPENAI_API_KEY')}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: env('OPENAI_MODEL') || 'gpt-4.1-mini',
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: systemPrompt() }, ...buildMessages(question, history)],
    }),
  });
  if (!response.ok) {
    throw new ProviderHttpError('openai', response.status, await readProviderErrorCode(response));
  }
  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content || '';
}

async function askAnthropic(question: string, history: AgentHistoryTurn[], timeoutMs: number) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'x-api-key': env('ANTHROPIC_API_KEY'),
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: env('ANTHROPIC_MODEL') || 'claude-haiku-4-5',
      max_tokens: 700,
      temperature: 0.2,
      system: systemPrompt(),
      messages: buildMessages(question, history),
    }),
  });
  if (!response.ok) {
    throw new ProviderHttpError('anthropic', response.status, await readProviderErrorCode(response));
  }
  const data = (await response.json()) as { content?: { text?: string }[] };
  return data.content?.[0]?.text || '';
}

async function askGeminiModel(model: string, inputSteps: unknown[], timeoutMs: number) {
  const thinkingLevel = model.includes('flash-lite') ? 'minimal' : 'low';
  const response = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
    method: 'POST',
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'x-goog-api-key': env('GEMINI_API_KEY'),
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model,
      store: false,
      system_instruction: systemPrompt(),
      input: inputSteps,
      generation_config: {
        temperature: 0.2,
        thinking_level: thinkingLevel,
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: GEMINI_RESPONSE_SCHEMA,
      },
    }),
  });
  if (!response.ok) {
    throw new ProviderHttpError('gemini', response.status, await readProviderErrorCode(response));
  }
  const data = (await response.json()) as {
    steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
  };

  const parts: string[] = [];
  for (const step of data.steps ?? []) {
    if (step.type !== 'model_output') continue;
    for (const item of step.content ?? []) {
      if (item.type === 'text' && typeof item.text === 'string') {
        parts.push(item.text);
      }
    }
  }
  return parts.join('');
}

async function askGemini(question: string, history: AgentHistoryTurn[], startedAt: number) {
  const inputSteps = [
    ...history.flatMap((turn) => [
      { type: 'user_input', content: [{ type: 'text', text: turn.question }] },
      { type: 'model_output', content: [{ type: 'text', text: turn.answer }] },
    ]),
    { type: 'user_input', content: [{ type: 'text', text: question }] },
  ];

  const primary = env('GEMINI_MODEL') || 'gemini-3.5-flash-lite';
  const models = Array.from(new Set([primary, 'gemini-helium']));
  let lastError: unknown = null;

  for (const model of models) {
    const timeoutMs = remainingTimeout(startedAt, GEMINI_TIMEOUT_MS);
    if (!timeoutMs) {
      lastError = lastError ?? new Error('Gemini budget exhausted');
      break;
    }
    try {
      const text = await askGeminiModel(model, inputSteps, timeoutMs);
      if (text) return text;
    } catch (error) {
      lastError = error;
      console.error(
        `[ask-agent] gemini model ${model} failed:`,
        error instanceof Error ? error.message : 'unknown',
      );
    }
  }

  throw lastError ?? new Error('Gemini request failed');
}

async function askXai(question: string, history: AgentHistoryTurn[], timeoutMs: number) {
  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      authorization: `Bearer ${env('XAI_API_KEY')}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: env('XAI_MODEL') || 'grok-3-mini',
      temperature: 0.2,
      messages: [{ role: 'system', content: systemPrompt() }, ...buildMessages(question, history)],
    }),
  });
  if (!response.ok) {
    throw new ProviderHttpError('xai', response.status, await readProviderErrorCode(response));
  }
  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content || '';
}

export async function handler(event: NetlifyEvent) {
  if (event.httpMethod === 'OPTIONS') return json(204, {});
  if (event.httpMethod !== 'POST') return json(405, { error: 'Use POST.' });

  const ip = clientIp(event.headers);
  if (rateLimited(ip)) {
    return json(429, { error: 'Too many questions. Try again in a few minutes.' });
  }

  let question = '';
  let history: AgentHistoryTurn[] = [];
  try {
    const body = JSON.parse(event.body || '{}') as { question?: unknown; history?: unknown };
    question = typeof body.question === 'string' ? body.question.trim() : '';
    history = sanitizeHistory(body.history);
  } catch {
    return json(400, { error: 'Send JSON with a question string.' });
  }

  if (!question) return json(400, { error: 'Ask a question.' });
  if (question.length > MAX_CHARS) return json(400, { error: 'Keep the question under 500 characters.' });

  const providers = configuredProviders();
  if (providers.length === 0) {
    return json(200, answerLocally(question, history), { 'x-agent-source': 'preview:no-key' });
  }

  const failures: string[] = [];
  const startedAt = Date.now();
  for (const provider of providers) {
    const timeoutMs = remainingTimeout(
      startedAt,
      provider === 'gemini' ? GEMINI_TIMEOUT_MS : REQUEST_TIMEOUT_MS,
    );
    if (!timeoutMs) {
      failures.push(`${provider}-budget`);
      break;
    }
    try {
      const raw =
        provider === 'gemini'
          ? await askGemini(question, history, startedAt)
          : provider === 'openai'
            ? await askOpenAI(question, history, timeoutMs)
            : provider === 'anthropic'
              ? await askAnthropic(question, history, timeoutMs)
              : await askXai(question, history, timeoutMs);
      const parsed = parseModelJson(raw);
      if (!parsed) {
        console.error(`[ask-agent] ${provider} returned non-conforming JSON`);
        failures.push(`${provider}-invalid-json`);
        continue;
      }
      return json(200, { ...parsed, mode: 'live' }, { 'x-agent-source': `live:${provider}` });
    } catch (error) {
      const reason =
        error instanceof ProviderHttpError
          ? `${provider}-${error.status}${error.code ? `-${error.code}` : ''}`
          : `${provider}-error`;
      console.error(`[ask-agent] ${provider} failed (${reason}):`, error instanceof Error ? error.message : 'unknown');
      failures.push(reason);
    }
  }

  return json(200, answerLocally(question, history), {
    'x-agent-source': `preview:${failures.join(',') || 'error'}`,
  });
}
