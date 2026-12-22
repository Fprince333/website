'use client';

import { useEffect, useRef, useState } from 'react';
import { answerLocally, starterPrompts, type AgentPayload } from '@src/data/willKnowledge';
import { playSound } from '@src/lib/soundEngine';

type Phase = 'idle' | 'tracing' | 'streaming' | 'done';

async function ask(question: string): Promise<AgentPayload> {
  try {
    const response = await fetch('/.netlify/functions/ask-agent', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question }),
    });
    if (response.status === 429) {
      return {
        mode: 'preview',
        traces: [],
        answer: 'Too many questions from this connection. Try again in a few minutes.',
        card: null,
      };
    }
    if (!response.ok) return answerLocally(question);
    return (await response.json()) as AgentPayload;
  } catch {
    return answerLocally(question);
  }
}

export function AskAgent() {
  const [question, setQuestion] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [payload, setPayload] = useState<AgentPayload | null>(null);
  const [visibleTraces, setVisibleTraces] = useState(0);
  const [streamed, setStreamed] = useState('');
  const [openTrace, setOpenTrace] = useState<string | null>(null);
  const runId = useRef(0);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      runId.current += 1;
    };
  }, []);

  useEffect(() => {
    if (!payload || !outputRef.current) return;
    const frame = window.requestAnimationFrame(() => {
      const target = document.querySelector('.agent-answer') ?? outputRef.current;
      if (!(target instanceof HTMLElement)) return;
      const body = target.closest('.hud-panel-body');
      if (body instanceof HTMLElement) {
        const top = target.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;
        body.scrollTo({ top: Math.max(0, top - 8), behavior: 'smooth' });
        return;
      }
      target.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [payload, phase]);

  async function run(nextQuestion: string) {
    const trimmed = nextQuestion.trim();
    if (!trimmed || phase === 'tracing' || phase === 'streaming') return;
    const id = ++runId.current;
    setQuestion(trimmed);
    setPayload(null);
    setStreamed('');
    setVisibleTraces(0);
    setOpenTrace(null);
    setPhase('tracing');
    playSound('click');

    const result = await ask(trimmed);
    if (id !== runId.current) return;
    setPayload(result);

    for (let index = 1; index <= result.traces.length; index += 1) {
      await new Promise((resolve) => setTimeout(resolve, 280));
      if (id !== runId.current) return;
      setVisibleTraces(index);
    }

    setPhase('streaming');
    for (let index = 1; index <= result.answer.length; index += 1) {
      await new Promise((resolve) => setTimeout(resolve, 8));
      if (id !== runId.current) return;
      setStreamed(result.answer.slice(0, index));
    }
    setPhase('done');
    playSound('chime');
  }

  return (
    <div className="agent-console">
      <div className="agent-console-head">
        <p className="status-pill">{payload?.mode === 'live' ? 'Live model' : 'Grounded answers'}</p>
      </div>

      <div className="prompt-row">
        {starterPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="prompt-chip"
            onMouseEnter={() => playSound('hover')}
            onClick={() => {
              setQuestion(prompt);
              void run(prompt);
            }}
          >
            {prompt}
          </button>
        ))}
      </div>

      <form
        className="agent-form"
        onSubmit={(event) => {
          event.preventDefault();
          void run(question);
        }}
      >
        <label className="sr-only" htmlFor="agent-question">
          Ask about Will’s work
        </label>
        <input
          id="agent-question"
          value={question}
          maxLength={500}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask about design systems, Figma, or the career timeline"
        />
        <button className="btn btn-primary" type="submit">
          Ask
        </button>
      </form>

      {payload ? (
        <div className="agent-output" ref={outputRef} aria-live="polite">
          <div className="trace-list">
            {payload.traces.slice(0, visibleTraces).map((trace) => (
              <div key={trace.id} className="trace-pill">
                <button
                  type="button"
                  aria-expanded={openTrace === trace.id}
                  onClick={() => setOpenTrace(openTrace === trace.id ? null : trace.id)}
                >
                  {trace.label}
                </button>
                {openTrace === trace.id ? <p>{trace.detail}</p> : null}
              </div>
            ))}
          </div>

          {phase === 'streaming' || phase === 'done' ? (
            <p className="agent-answer">
              {streamed}
              {phase === 'streaming' ? <span className="caret" aria-hidden="true" /> : null}
            </p>
          ) : null}

          {phase === 'done' && payload.card ? (
            <article className="gen-card">
              <h3>{payload.card.title}</h3>
              <dl>
                {payload.card.rows.map((row) => (
                  <div key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.href ? <a href={row.href}>{row.value}</a> : row.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
