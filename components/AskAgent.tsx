'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import {
  answerLocally,
  starterPrompts,
  willKnowledge,
  type AgentCard,
  type AgentHistoryTurn,
  type AgentPayload,
  type AgentTrace,
} from '@src/data/willKnowledge';
import { playSound, unlockAudio } from '@src/lib/soundEngine';

type Phase = 'idle' | 'tracing' | 'streaming' | 'done';

export type AgentMeta = {
  status: 'READY' | 'THINKING' | 'STREAMING';
  hasTurns: boolean;
};

type Turn = {
  id: number;
  question: string;
  phase: Phase;
  payload: AgentPayload | null;
  streamed: string;
  traceOpen: boolean;
};

const starters = [
  { label: 'Figma to React', question: starterPrompts[0] },
  { label: 'Staff role fit', question: starterPrompts[1] },
  { label: 'Caregiver architecture', question: starterPrompts[2] },
  { label: 'Agents in production', question: starterPrompts[3] },
] as const;

const sourceNames: Record<string, string> = {
  ds: 'Design System',
  figma: 'Figma Triage',
  career: 'Experience',
  caregiver: 'Caregiver',
  contact: 'Contact',
};

const caseHrefs: Record<string, string> = {
  '/work/cross-platform-design-system/': '/work/cross-platform-design-system/',
  '/work/figma-code-connect-agents/': '/work/figma-code-connect-agents/',
  '/work/figma-drift-to-code-connect/': '/work/figma-code-connect-agents/',
  '/work/caregiver-app-foundation/': '/work/caregiver-app-foundation/',
};

const externalHrefs = new Set([
  `mailto:${willKnowledge.identity.email}`,
  willKnowledge.identity.linkedin,
  willKnowledge.identity.github,
]);

async function ask(question: string, history: AgentHistoryTurn[]): Promise<AgentPayload> {
  try {
    const response = await fetch('/.netlify/functions/ask-agent', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question, history }),
    });
    if (response.status === 429) {
      return {
        mode: 'preview',
        traces: [],
        answer: 'Too many questions from this connection. Try again in a few minutes.',
        card: null,
      };
    }
    if (!response.ok) return answerLocally(question, history);
    return (await response.json()) as AgentPayload;
  } catch {
    return answerLocally(question, history);
  }
}

function cleanAnswer(answer: string) {
  return answer
    .replace(/[^.?!]*(api key|preview mode|netlify)[^.?!]*[.?!]?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function safeHref(href?: string) {
  if (!href) return undefined;
  if (externalHrefs.has(href)) return href;
  return caseHrefs[href] ?? (href.startsWith('/work/') ? href : undefined);
}

function sourceLabel(traces: AgentTrace[]) {
  const names = traces.map((trace) => sourceNames[trace.id] ?? trace.label);
  const count = traces.length;
  return `Checked ${count} ${count === 1 ? 'source' : 'sources'} · ${names.join(', ')}`;
}

function followUps(question: string) {
  const q = question.toLowerCase();
  if (q.includes('figma') || q.includes('bridge')) {
    return ['Why did he retire the sync pipeline?', 'How does Will direct agents?'];
  }
  if (q.includes('staff') || q.includes('role') || q.includes('pitch')) {
    return ['How does Will bridge Figma and React?', 'What did he build for Caregiver?'];
  }
  if (q.includes('caregiver')) {
    return ['How does the cross-platform design system work?', 'Where does Will fit a Staff role?'];
  }
  return ['How does Will bridge Figma and React?', 'Pitch Will for a Staff role'];
}

function statusLabel(phase: Phase): AgentMeta['status'] {
  if (phase === 'tracing') return 'THINKING';
  if (phase === 'streaming') return 'STREAMING';
  return 'READY';
}

export function AskAgent({
  onMetaChange,
  resetRef,
}: {
  onMetaChange?: (meta: AgentMeta) => void;
  resetRef?: MutableRefObject<(() => void) | null>;
}) {
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [compact, setCompact] = useState(false);
  const runId = useRef(0);
  const threadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const busy = turns.some((turn) => turn.phase === 'tracing' || turn.phase === 'streaming');
  const latest = turns[turns.length - 1];
  const status = statusLabel(latest?.phase ?? 'idle');
  const hasTurns = turns.length > 0;

  useEffect(() => {
    onMetaChange?.({ status, hasTurns });
  }, [status, hasTurns, onMetaChange]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 720px)');
    const sync = () => setCompact(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => {
      runId.current += 1;
      media.removeEventListener('change', sync);
    };
  }, []);

  const prevTurnCountRef = useRef(0);
  const latestTurnRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    if (turns.length === 0) {
      prevTurnCountRef.current = 0;
      thread.scrollTop = 0;
      return;
    }
    if (turns.length > prevTurnCountRef.current) {
      prevTurnCountRef.current = turns.length;
      if (turns.length === 1) {
        thread.scrollTop = 0;
      } else {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        latestTurnRef.current?.scrollIntoView({
          block: 'start',
          behavior: reduceMotion ? 'auto' : 'smooth',
        });
      }
    }
  }, [turns.length]);

  function patchTurn(id: number, patch: Partial<Turn>) {
    setTurns((current) => current.map((turn) => (turn.id === id ? { ...turn, ...patch } : turn)));
  }

  function streamText(id: number, text: string) {
    return new Promise<boolean>((resolve) => {
      const charsPerSecond = 170;
      const startTime = performance.now();
      let lastLength = 0;

      const step = (now: number) => {
        if (id !== runId.current) {
          resolve(false);
          return;
        }
        const elapsedSec = Math.max(0, (now - startTime) / 1000);
        const targetLength = Math.min(text.length, Math.max(1, Math.floor(elapsedSec * charsPerSecond)));
        if (targetLength !== lastLength) {
          lastLength = targetLength;
          patchTurn(id, { streamed: text.slice(0, targetLength) });
        }
        if (targetLength >= text.length) {
          resolve(true);
          return;
        }
        requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    });
  }

  async function run(nextQuestion: string) {
    const trimmed = nextQuestion.trim();
    if (!trimmed || busy) return;
    const history: AgentHistoryTurn[] = turns
      .filter((turn) => turn.phase === 'done' && turn.payload?.answer)
      .slice(-6)
      .map((turn) => ({ question: turn.question, answer: turn.payload!.answer }));
    const id = ++runId.current;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setDraft('');
    setTurns((current) => [
      ...current,
      { id, question: trimmed, phase: 'tracing', payload: null, streamed: '', traceOpen: false },
    ]);
    playSound('click');
    playSound('ask');

    const result = await ask(trimmed, history);
    if (id !== runId.current) return;
    const payload = { ...result, answer: cleanAnswer(result.answer) || result.answer };
    patchTurn(id, { payload });

    if (!reduceMotion) {
      await new Promise((resolve) => setTimeout(resolve, 320));
      if (id !== runId.current) return;
    }

    patchTurn(id, { phase: 'streaming' });
    if (reduceMotion) {
      patchTurn(id, { phase: 'done', streamed: payload.answer });
      playSound('information');
      return;
    }

    const finished = await streamText(id, payload.answer);
    if (!finished || id !== runId.current) return;
    patchTurn(id, { phase: 'done', streamed: payload.answer });
    playSound('information');
  }

  function reset() {
    runId.current += 1;
    setTurns([]);
    setDraft('');
    playSound('click');
    inputRef.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!resetRef) return;
    resetRef.current = reset;
    return () => {
      resetRef.current = null;
    };
  });

  return (
    <div className="agent-console">
      <div className="agent-thread" ref={threadRef}>
        {turns.length === 0 ? (
          <div className="agent-empty">
            <div className="agent-intro">
              <div className="agent-avatar">
                <img src="/static/img/profile.jpg" alt="Will Smith" width={56} height={56} decoding="async" />
              </div>
              <div className="agent-intro-copy">
                <p className="agent-intro-meta mono">WILL SMITH · GREENWICH, CT · REMOTE US</p>
                <p>Ask about Will&apos;s design system work, Figma-to-code workflows, or where he fits best.</p>
              </div>
            </div>
            <div className="agent-starters">
              {starters.map((starter) => (
                <button
                  key={starter.label}
                  type="button"
                  className="prompt-chip"
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') playSound('hover');
                  }}
                  onClick={() => void run(starter.question)}
                >
                  {starter.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="agent-turns">
            {turns.map((turn, index) => (
              <article
                key={turn.id}
                ref={index === turns.length - 1 ? latestTurnRef : undefined}
                className="agent-turn"
              >
                <p className="agent-user">{turn.question}</p>
                {turn.payload && turn.payload.traces.length > 0 ? (
                  <div className="agent-trace">
                    <button
                      type="button"
                      aria-expanded={turn.traceOpen}
                      onClick={() => patchTurn(turn.id, { traceOpen: !turn.traceOpen })}
                    >
                      <span aria-hidden="true">{turn.traceOpen ? '▾' : '▸'}</span>
                      {sourceLabel(turn.payload.traces)}
                    </button>
                    {turn.traceOpen ? (
                      <ol>
                        {turn.payload.traces.map((trace) => (
                          <li key={trace.id}>
                            <strong>{sourceNames[trace.id] ?? trace.label}</strong>
                            <span>{trace.detail}</span>
                          </li>
                        ))}
                      </ol>
                    ) : null}
                  </div>
                ) : turn.phase === 'tracing' ? (
                  <p className="agent-trace-wait">Checking verified sources</p>
                ) : null}

                {turn.phase === 'streaming' || turn.phase === 'done' ? (
                  <div className="agent-answer">
                    {turn.streamed.split(/\n+/).map((paragraph, paragraphIndex) => (
                      <p key={paragraphIndex}>
                        {paragraph}
                        {turn.phase === 'streaming' && paragraphIndex === turn.streamed.split(/\n+/).length - 1 ? (
                          <span className="caret" aria-hidden="true" />
                        ) : null}
                      </p>
                    ))}
                  </div>
                ) : null}

                {turn.phase === 'done' && turn.payload?.card ? <AgentCardView card={turn.payload.card} /> : null}

                {turn.phase === 'done' && index === turns.length - 1 ? (
                  <div className="agent-followups">
                    {(turn.payload?.followUps && turn.payload.followUps.length > 0
                      ? turn.payload.followUps
                      : followUps(turn.question)
                    ).map((prompt) => (
                      <button key={prompt} type="button" className="agent-followup" onClick={() => void run(prompt)}>
                        {prompt}
                      </button>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </div>

      <form
        className="agent-composer"
        onSubmit={(event) => {
          event.preventDefault();
          void run(draft);
        }}
      >
        <label className="sr-only" htmlFor="agent-question">
          Ask about Will’s work
        </label>
        <input
          ref={inputRef}
          id="agent-question"
          name="question"
          value={draft}
          maxLength={500}
          autoComplete="off"
          enterKeyHint="send"
          onChange={(event) => setDraft(event.target.value)}
          placeholder={compact ? 'Ask about Will’s work…' : 'Ask about Will’s design systems, React/RN architecture, or role fit…'}
        />
        <button className="btn btn-primary agent-send" type="submit" disabled={busy || !draft.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

function AgentCardView({ card }: { card: AgentCard }) {
  return (
    <div className="gen-card">
      <h3>{card.title}</h3>
      <dl>
        {card.rows.map((row) => {
          const href = safeHref(row.href);
          const isExternal = Boolean(href && !href.startsWith('/'));
          const isHttp = Boolean(href && href.startsWith('https://'));
          return (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>
                {href ? (
                  isExternal ? (
                    <a
                      href={href}
                      target={isHttp ? '_blank' : undefined}
                      rel={isHttp ? 'noopener noreferrer' : undefined}
                      onClick={() => {
                        unlockAudio();
                        playSound('click');
                      }}
                    >
                      {row.value}
                    </a>
                  ) : (
                    <Link
                      href={href}
                      onClick={() => {
                        unlockAudio();
                        playSound('click');
                      }}
                    >
                      {row.value}
                    </Link>
                  )
                ) : (
                  row.value
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
