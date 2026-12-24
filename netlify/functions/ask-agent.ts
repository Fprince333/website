import { answerLocally, knowledgeDocument, type AgentPayload } from '../../src/data/willKnowledge';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 8;
const MAX_CHARS = 500;
const hits = new Map<string, number[]>();

type NetlifyEvent = {
  httpMethod?: string;
  headers?: Record<string, string | undefined>;
  body?: string | null;
};

function json(status: number, body: unknown) {
  return {
    statusCode: status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
    body: JSON.stringify(body),
  };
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

function configuredProvider() {
  if (process.env.OPENAI_API_KEY) return 'openai' as const;
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic' as const;
  if (process.env.XAI_API_KEY) return 'xai' as const;
  return null;
}

function systemPrompt() {
  return [
    'You are the portfolio agent for Will Smith.',
    'Answer only from the verified knowledge below.',
    'If a question asks for a fact that is not in the knowledge, say you do not have that verified fact.',
    'Never invent metrics, employers, dates, or ownership claims.',
    'Never call Will the sole owner of the shared design system.',
    'Describe AI work as directing agents. Do not name a specific coding-agent product.',
    'Never mention Chromatic.',
    'Keep Will’s current employer generic as a connected health platform rather than naming a company.',
    'Use present tense for current work and past tense for past roles.',
    'Return JSON only with keys traces, answer, and card.',
    'traces is an array of {id, label, detail}.',
    'card is null or {kind, title, rows} where rows are {label, value, href?}.',
    'kind must be one of role-fit, design-system, career, figma-agents, caregiver.',
    '',
    knowledgeDocument(),
  ].join('\n');
}

const VALID_CARD_KINDS = new Set(['role-fit', 'design-system', 'career', 'figma-agents', 'caregiver']);

function parseModelJson(text: string): Omit<AgentPayload, 'mode'> | null {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const parsed = JSON.parse(text.slice(start, end + 1)) as Partial<Omit<AgentPayload, 'mode'>>;
    if (!parsed || typeof parsed.answer !== 'string' || !parsed.answer.trim() || !Array.isArray(parsed.traces)) {
      return null;
    }
    const traces = parsed.traces
      .filter(
        (t): t is AgentPayload['traces'][number] =>
          Boolean(t && typeof t.id === 'string' && typeof t.label === 'string' && typeof t.detail === 'string'),
      )
      .slice(0, 6);

    let card: AgentPayload['card'] = null;
    if (
      parsed.card &&
      typeof parsed.card.title === 'string' &&
      VALID_CARD_KINDS.has(parsed.card.kind) &&
      Array.isArray(parsed.card.rows)
    ) {
      const rows = parsed.card.rows
        .filter((r) => Boolean(r && typeof r.label === 'string' && typeof r.value === 'string'))
        .map((r) => ({
          label: r.label,
          value: r.value,
          ...(typeof r.href === 'string' ? { href: r.href } : {}),
        }))
        .slice(0, 6);
      if (rows.length > 0) {
        card = { kind: parsed.card.kind, title: parsed.card.title, rows };
      }
    }

    return { traces, answer: parsed.answer.trim(), card };
  } catch {
    return null;
  }
}

const REQUEST_TIMEOUT_MS = 9000;

async function askOpenAI(question: string) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt() },
        { role: 'user', content: question },
      ],
    }),
  });
  if (!response.ok) throw new Error('OpenAI request failed');
  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content || '';
}

async function askAnthropic(question: string) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY || '',
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5',
      max_tokens: 700,
      temperature: 0.2,
      system: systemPrompt(),
      messages: [{ role: 'user', content: question }],
    }),
  });
  if (!response.ok) throw new Error('Anthropic request failed');
  const data = (await response.json()) as { content?: { text?: string }[] };
  return data.content?.[0]?.text || '';
}

async function askXai(question: string) {
  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      authorization: `Bearer ${process.env.XAI_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.XAI_MODEL || 'grok-3-mini',
      temperature: 0.2,
      messages: [
        { role: 'system', content: systemPrompt() },
        { role: 'user', content: question },
      ],
    }),
  });
  if (!response.ok) throw new Error('xAI request failed');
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
  try {
    const body = JSON.parse(event.body || '{}') as { question?: unknown };
    question = typeof body.question === 'string' ? body.question.trim() : '';
  } catch {
    return json(400, { error: 'Send JSON with a question string.' });
  }

  if (!question) return json(400, { error: 'Ask a question.' });
  if (question.length > MAX_CHARS) return json(400, { error: 'Keep the question under 500 characters.' });

  const provider = configuredProvider();
  if (!provider) {
    return json(200, answerLocally(question));
  }

  try {
    const raw =
      provider === 'openai'
        ? await askOpenAI(question)
        : provider === 'anthropic'
          ? await askAnthropic(question)
          : await askXai(question);
    const parsed = parseModelJson(raw);
    if (!parsed) {
      const fallback = answerLocally(question);
      return json(200, { ...fallback, mode: 'preview' });
    }
    return json(200, { ...parsed, mode: 'live' });
  } catch {
    return json(200, answerLocally(question));
  }
}
