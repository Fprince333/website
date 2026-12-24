'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AskAgent, type AgentMeta } from '@/components/AskAgent';
import { CraftFrame } from '@/components/CraftFrame';
import { TrenchRun } from '@/components/TrenchRun';
import { TriageSandbox } from '@/components/TriageSandbox';
import { caseStudies, earlierCareer, experience } from '@/lib/content';
import { playSound, unlockAudio } from '@src/lib/soundEngine';

type Panel = 'work' | 'agent' | 'lab';

const modules: Array<{ id: Panel | 'trench'; label: string; shortcut: string }> = [
  { id: 'work', label: 'Work', shortcut: '1' },
  { id: 'agent', label: 'Ask Agent', shortcut: '2' },
  { id: 'lab', label: 'Figma Lab', shortcut: '3' },
  { id: 'trench', label: 'Trench Run', shortcut: '4' },
];

function panelFromHash(hash: string): Panel | null {
  if (hash === '#work') return 'work';
  if (hash === '#agent') return 'agent';
  if (hash === '#triage' || hash === '#lab') return 'lab';
  return null;
}

function ModuleIcon({ id }: { id: Panel | 'trench' }) {
  if (id === 'work') {
    return (
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="2.5" y="4.5" width="13" height="10" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
        <path d="M6.5 4.5V3.6A1.1 1.1 0 0 1 7.6 2.5h2.8A1.1 1.1 0 0 1 11.5 3.6v.9" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (id === 'agent') {
    return (
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M3.2 4.2h11.6v7.2H8.1L4.4 14.2v-2.8H3.2V4.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === 'lab') {
    return (
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M7.2 2.6h3.6v3.1l3.4 6.2a1.4 1.4 0 0 1-1.2 2.1H5a1.4 1.4 0 0 1-1.2-2.1l3.4-6.2V2.6Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M6.4 10.4h5.2" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M9 2.4 15.2 14H2.8L9 2.4Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9 7.2v3.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function CockpitHome() {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [lastPanel, setLastPanel] = useState<Panel>('work');
  const [trenchBriefing, setTrenchBriefing] = useState(false);
  const [agentMeta, setAgentMeta] = useState<AgentMeta>({ status: 'READY', hasTurns: false });
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const resetAgentRef = useRef<(() => void) | null>(null);
  const panelRef = useRef<Panel | null>(null);
  const trenchRef = useRef(false);
  const keyboardNavRef = useRef(false);

  panelRef.current = panel;
  trenchRef.current = trenchBriefing;

  useEffect(() => {
    const onKey = () => {
      keyboardNavRef.current = true;
    };
    const onPointer = () => {
      keyboardNavRef.current = false;
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointer, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onPointer, true);
    };
  }, []);

  const handleAgentMeta = useCallback((meta: AgentMeta) => {
    setAgentMeta((prev) =>
      prev.status === meta.status && prev.hasTurns === meta.hasTurns ? prev : meta,
    );
  }, []);

  const openPanel = useCallback((next: Panel, trigger?: HTMLButtonElement | null, viaKeyboard = false) => {
    unlockAudio();
    playSound('click');
    if (trigger) lastTrigger.current = trigger;
    if (trenchRef.current) {
      window.dispatchEvent(new Event('lws-close-trench'));
      setTrenchBriefing(false);
    }
    const current = panelRef.current;
    if (current === next) return;
    if (current === null) {
      playSound('deploy');
      playSound('typing');
    }
    setLastPanel(next);
    setPanel(next);
    const hash = next === 'lab' ? '#triage' : `#${next}`;
    if (window.location.hash !== hash) history.replaceState(null, '', hash);
    if (viaKeyboard) {
      requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
    }
  }, []);

  const closePanel = useCallback((viaKeyboard = false) => {
    if (!panelRef.current) return;
    playSound('click');
    playSound('retract');
    setPanel(null);
    if (window.location.hash) history.replaceState(null, '', window.location.pathname);
    if (viaKeyboard) {
      lastTrigger.current?.focus({ preventScroll: true });
    } else if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  const launchTrench = useCallback(() => {
    unlockAudio();
    playSound('click');
    if (trenchRef.current) {
      window.dispatchEvent(new Event('lws-close-trench'));
      setTrenchBriefing(false);
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      return;
    }
    setPanel(null);
    if (window.location.hash) history.replaceState(null, '', window.location.pathname);
    playSound('deploy');
    window.dispatchEvent(new Event('lws-launch-trench'));
  }, []);

  useEffect(() => {
    const syncHash = () => {
      const next = panelFromHash(window.location.hash);
      if (next) setLastPanel(next);
      setPanel(next);
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    const openWork = () => {
      setLastPanel('work');
      setPanel('work');
    };
    const onBriefing = () => {
      setTrenchBriefing(true);
      setPanel(null);
    };
    const onExit = () => {
      setTrenchBriefing(false);
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    };
    window.addEventListener('lws-open-work', openWork);
    window.addEventListener('lws-trench-briefing', onBriefing);
    window.addEventListener('lws-trench-exit', onExit);
    return () => {
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('lws-open-work', openWork);
      window.removeEventListener('lws-trench-briefing', onBriefing);
      window.removeEventListener('lws-trench-exit', onExit);
    };
  }, []);

  useEffect(() => {
    if (!panel) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePanel(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel, closePanel]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (document.body.classList.contains('trench-locked') || trenchRef.current) return;
      if (event.key === '1') openPanel('work', null, true);
      if (event.key === '2') openPanel('agent', null, true);
      if (event.key === '3') openPanel('lab', null, true);
      if (event.key === '4') launchTrench();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openPanel, launchTrench]);

  const isOpen = panel !== null;
  const displayPanel = panel ?? lastPanel;
  const title = displayPanel === 'work' ? 'Selected work' : displayPanel === 'agent' ? 'Ask Agent' : 'Figma Lab';

  return (
    <div className="cockpit-home">
      <section className="hero" aria-labelledby="hero-name">
        <TrenchRun identityHidden={isOpen || trenchBriefing}>
          <p className="horizon-kicker">DESIGN SYSTEMS · FRONTEND PLATFORM · APPLIED AI</p>
          <h1 id="hero-name">Will Smith</h1>
          <p className="horizon-line">
            I lead frontend architecture and design systems at Higi, writing React and React Native every day, and I direct agents across tools like Figma, GitHub, and Jira.
          </p>
        </TrenchRun>
      </section>

      <div
        className={isOpen ? 'hud-panel is-open' : 'hud-panel'}
        role="dialog"
        aria-modal={isOpen ? 'true' : undefined}
        aria-labelledby="hud-title"
        aria-hidden={!isOpen}
        inert={!isOpen || undefined}
      >
        <CraftFrame className="hud-panel-frame">
          <div className="hud-panel-surface" data-panel={displayPanel}>
            <div className="hud-panel-bar">
              <div className="hud-panel-bar-title">
                <h2 id="hud-title">{title}</h2>
                {displayPanel === 'agent' ? (
                  <p className={agentMeta.status === 'READY' ? 'agent-status' : 'agent-status is-busy'} aria-live="polite">
                    {agentMeta.status}
                  </p>
                ) : null}
              </div>
              <div className="hud-panel-bar-actions">
                {displayPanel === 'agent' && agentMeta.hasTurns ? (
                  <button
                    className="agent-clear"
                    type="button"
                    onClick={() => resetAgentRef.current?.()}
                  >
                    New
                  </button>
                ) : null}
                <button
                  ref={closeRef}
                  className="hud-close"
                  type="button"
                  onClick={(event) => closePanel(keyboardNavRef.current && event.detail === 0)}
                >
                  Horizon
                </button>
              </div>
            </div>

            <div className="hud-panel-stack">
              <div
                className={displayPanel === 'work' ? 'hud-pane hud-pane-scroll is-active' : 'hud-pane hud-pane-scroll'}
                aria-hidden={displayPanel !== 'work'}
                inert={displayPanel !== 'work' || undefined}
              >
                <div className="hud-pane-inner hud-work">
                  <p className="hud-lead">Design systems, design-to-code tooling, and product architecture.</p>
                  <div className="work-list">
                    {caseStudies.map((study) => (
                      <article key={study.slug} className="work-card">
                        <a className="work-item" href={`/work/${study.slug}/`}>
                          <div className="work-item-head">
                            <p className="work-card-eyebrow mono">{study.eyebrow}</p>
                            <h3>{study.title}</h3>
                            <p className="work-card-meta">{study.role}</p>
                            <p className="work-card-metric mono">{study.cardMetric}</p>
                          </div>
                          <p className="work-item-summary">{study.summary}</p>
                          <div className="work-card-footer">
                            <ul className="work-card-tags">
                              {study.stack.map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                            </ul>
                            <span className="work-open">Open case study →</span>
                          </div>
                        </a>
                      </article>
                    ))}
                  </div>
                  <div className="hud-experience">
                    <h3>Experience</h3>
                    <div className="hud-roles">
                      {experience.map((item) => (
                        <article key={item.org} className="hud-role">
                          <p className="mono hud-role-period">{item.period}</p>
                          <div className="hud-role-detail">
                            <h4>{item.org}</h4>
                            <p className="mono hud-role-title">{item.role}</p>
                            <p className="hud-role-body">{item.body}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                    <p className="hud-earlier">{earlierCareer}</p>
                  </div>
                </div>
              </div>

              <div
                className={displayPanel === 'agent' ? 'hud-pane hud-pane-agent is-active' : 'hud-pane hud-pane-agent'}
                aria-hidden={displayPanel !== 'agent'}
                inert={displayPanel !== 'agent' || undefined}
              >
                <AskAgent onMetaChange={handleAgentMeta} resetRef={resetAgentRef} />
              </div>

              <div
                className={displayPanel === 'lab' ? 'hud-pane hud-pane-scroll is-active' : 'hud-pane hud-pane-scroll'}
                aria-hidden={displayPanel !== 'lab'}
                inert={displayPanel !== 'lab' || undefined}
              >
                <div className="hud-pane-inner hud-lab">
                  <p className="hud-lead">
                    Change a token, watch figma-change-triage check Code Connect, lint, contrast, and cross-platform parity, then auto-fix with a semantic token.
                  </p>
                  <TriageSandbox />
                </div>
              </div>
            </div>
          </div>
        </CraftFrame>
      </div>

      <CraftFrame className="cockpit-dock">
        <nav aria-label="Cockpit command deck">
          <div className="cockpit-dock-keys">
            {modules.map((module) => {
              const active = trenchBriefing ? module.id === 'trench' : module.id !== 'trench' && panel === module.id;
              return (
                <button
                  key={module.id}
                  type="button"
                  className={active ? 'dock-key is-active' : 'dock-key'}
                  aria-pressed={active}
                  aria-keyshortcuts={module.shortcut}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') playSound('hover');
                  }}
                  onPointerDown={(event) => {
                    if (event.pointerType === 'mouse') event.currentTarget.classList.add('is-pressed');
                  }}
                  onPointerUp={(event) => event.currentTarget.classList.remove('is-pressed')}
                  onPointerLeave={(event) => event.currentTarget.classList.remove('is-pressed')}
                  onPointerCancel={(event) => event.currentTarget.classList.remove('is-pressed')}
                  onClick={(event) => {
                    const viaKeyboard = keyboardNavRef.current && event.detail === 0;
                    if (module.id === 'trench') {
                      launchTrench();
                      return;
                    }
                    if (panel === module.id) {
                      closePanel(viaKeyboard);
                      return;
                    }
                    openPanel(module.id, event.currentTarget, viaKeyboard);
                  }}
                >
                  <span className="dock-light" aria-hidden="true" />
                  <ModuleIcon id={module.id} />
                  <span className="dock-label">{module.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </CraftFrame>
    </div>
  );
}
