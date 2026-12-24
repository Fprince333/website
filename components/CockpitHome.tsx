'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AskAgent, type AgentMeta } from '@/components/AskAgent';
import { CaseIllustration } from '@/components/CaseIllustration';
import { CraftFrame } from '@/components/CraftFrame';
import { TrenchRun } from '@/components/TrenchRun';
import { TriageSandbox } from '@/components/TriageSandbox';
import { caseStudies, earlierCareer, experience } from '@/lib/content';
import {
  consumePendingCockpitTarget,
  getSavedWorkScrollTop,
  listenCockpitActions,
  peekPendingCockpitTarget,
  saveWorkScrollTop,
  setActiveCockpitModule,
  type CockpitPanel,
} from '@src/lib/cockpitNav';
import { playSound, unlockAudio } from '@src/lib/soundEngine';

function panelFromHash(hash: string): CockpitPanel | null {
  if (hash === '#work') return 'work';
  if (hash === '#agent') return 'agent';
  if (hash === '#triage' || hash === '#lab') return 'lab';
  return null;
}

export function CockpitHome() {
  const [panel, setPanel] = useState<CockpitPanel | null>(() => {
    const pending = peekPendingCockpitTarget();
    return pending && pending !== 'trench' ? pending : null;
  });
  const [lastPanel, setLastPanel] = useState<CockpitPanel>(() => {
    const pending = peekPendingCockpitTarget();
    return pending && pending !== 'trench' ? pending : 'work';
  });
  const [instantOpen, setInstantOpen] = useState<boolean>(() => {
    const pending = peekPendingCockpitTarget();
    return pending !== null && pending !== 'trench';
  });
  const [trenchBriefing, setTrenchBriefing] = useState(false);
  const [agentMeta, setAgentMeta] = useState<AgentMeta>({ status: 'READY', hasTurns: false });
  const closeRef = useRef<HTMLButtonElement>(null);
  const workScrollRef = useRef<HTMLDivElement>(null);
  const resetAgentRef = useRef<(() => void) | null>(null);
  const panelRef = useRef<CockpitPanel | null>(panel);
  const trenchRef = useRef(false);
  const keyboardNavRef = useRef(false);

  panelRef.current = panel;
  trenchRef.current = trenchBriefing;

  useEffect(() => {
    setActiveCockpitModule(trenchBriefing ? 'trench' : panel);
  }, [panel, trenchBriefing]);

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

  const openPanel = useCallback((next: CockpitPanel, viaKeyboard = false) => {
    unlockAudio();
    playSound('click');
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
    setInstantOpen(false);
    setLastPanel(next);
    setPanel(next);
    setActiveCockpitModule(next);
    const hash = next === 'lab' ? '#triage' : `#${next}`;
    if (window.location.hash !== hash) history.replaceState(null, '', hash);
    if (viaKeyboard) {
      requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
    }
  }, []);

  const closePanel = useCallback((viaKeyboard = false) => {
    if (trenchRef.current) {
      playSound('click');
      window.dispatchEvent(new Event('lws-close-trench'));
      setTrenchBriefing(false);
      setActiveCockpitModule(null);
      return;
    }
    if (!panelRef.current) return;
    playSound('click');
    playSound('retract');
    setInstantOpen(false);
    setPanel(null);
    setActiveCockpitModule(null);
    if (window.location.hash) history.replaceState(null, '', window.location.pathname);
    if (!viaKeyboard && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  const launchTrench = useCallback(() => {
    unlockAudio();
    playSound('click');
    if (trenchRef.current) {
      window.dispatchEvent(new Event('lws-close-trench'));
      setTrenchBriefing(false);
      setActiveCockpitModule(null);
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      return;
    }
    setInstantOpen(false);
    setPanel(null);
    setActiveCockpitModule('trench');
    if (window.location.hash) history.replaceState(null, '', window.location.pathname);
    playSound('deploy');
    window.dispatchEvent(new Event('lws-launch-trench'));
  }, []);

  useLayoutEffect(() => {
    const pending = consumePendingCockpitTarget();
    let rafId = 0;

    const releaseInstant = () => {
      rafId = requestAnimationFrame(() => setInstantOpen(false));
    };

    if (pending === 'trench') {
      setPanel(null);
      setTrenchBriefing(true);
      setActiveCockpitModule('trench');
      window.dispatchEvent(new Event('lws-launch-trench'));
      return () => undefined;
    }

    const targetPanel = pending ?? panelFromHash(window.location.hash);
    if (targetPanel) {
      setInstantOpen(true);
      setLastPanel(targetPanel);
      setPanel(targetPanel);
      setActiveCockpitModule(targetPanel);
      if (targetPanel === 'work' && workScrollRef.current) {
        workScrollRef.current.scrollTop = getSavedWorkScrollTop();
      }
      releaseInstant();
    } else if (instantOpen) {
      releaseInstant();
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const syncHash = () => {
      const next = panelFromHash(window.location.hash);
      if (next) setLastPanel(next);
      setPanel(next);
      setActiveCockpitModule(next);
    };
    const openWork = () => {
      setLastPanel('work');
      setPanel('work');
      setActiveCockpitModule('work');
    };
    const onBriefing = () => {
      setTrenchBriefing(true);
      setPanel(null);
      setActiveCockpitModule('trench');
    };
    const onExit = () => {
      setTrenchBriefing(false);
      setActiveCockpitModule(panelRef.current);
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    };

    const unlistenActions = listenCockpitActions((action) => {
      if (action.type === 'go-horizon') {
        closePanel(Boolean(action.viaKeyboard));
        return;
      }
      if (action.type === 'open-panel') {
        openPanel(action.panel, Boolean(action.viaKeyboard));
        return;
      }
      if (action.module === 'trench') {
        launchTrench();
        return;
      }
      if (panelRef.current === action.module) {
        closePanel(Boolean(action.viaKeyboard));
        return;
      }
      openPanel(action.module, Boolean(action.viaKeyboard));
    });

    window.addEventListener('hashchange', syncHash);
    window.addEventListener('lws-open-work', openWork);
    window.addEventListener('lws-trench-briefing', onBriefing);
    window.addEventListener('lws-trench-exit', onExit);
    return () => {
      unlistenActions();
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('lws-open-work', openWork);
      window.removeEventListener('lws-trench-briefing', onBriefing);
      window.removeEventListener('lws-trench-exit', onExit);
    };
  }, [closePanel, launchTrench, openPanel]);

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

  const isOpen = panel !== null;
  const displayPanel = panel ?? lastPanel;
  const title = displayPanel === 'work' ? 'Selected work' : displayPanel === 'agent' ? 'Ask Agent' : 'Figma Lab';
  const panelClass = isOpen
    ? instantOpen
      ? 'hud-panel is-open is-instant'
      : 'hud-panel is-open'
    : 'hud-panel';

  return (
    <div className="cockpit-home">
      <section className="hero" aria-labelledby="hero-name">
        <TrenchRun identityHidden={isOpen || trenchBriefing}>
          <p className="horizon-kicker">DESIGN SYSTEMS · FRONTEND PLATFORM · APPLIED AI</p>
          <h1 id="hero-name">Will Smith</h1>
          <p className="horizon-line">
            I lead frontend architecture and design systems, writing React and React Native every day, and I direct agents across tools like Figma, GitHub, and Jira.
          </p>
        </TrenchRun>
      </section>

      <div
        className={panelClass}
        role="dialog"
        aria-modal={isOpen ? 'true' : undefined}
        aria-labelledby="hud-title"
        aria-hidden={!isOpen}
        inert={!isOpen || undefined}
      >
        <CraftFrame className="hud-panel-frame">
          <div className="hud-panel-surface">
            <div className="hud-panel-bar">
              <div className="hud-panel-title-wrap">
                <h2 id="hud-title">{title}</h2>
                {displayPanel === 'agent' ? (
                  <span
                    className={
                      agentMeta.status === 'READY'
                        ? 'hud-agent-status'
                        : 'hud-agent-status is-busy'
                    }
                    aria-live="polite"
                  >
                    {agentMeta.status}
                  </span>
                ) : null}
              </div>
              <div className="hud-panel-bar-actions">
                {displayPanel === 'agent' && agentMeta.hasTurns ? (
                  <button
                    className="agent-clear"
                    type="button"
                    onClick={() => resetAgentRef.current?.()}
                  >
                    Clear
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
                ref={workScrollRef}
                className={displayPanel === 'work' ? 'hud-pane hud-pane-scroll is-active' : 'hud-pane hud-pane-scroll'}
                aria-hidden={displayPanel !== 'work'}
                inert={displayPanel !== 'work' || undefined}
              >
                <div className="hud-pane-inner hud-work">
                  <p className="hud-lead">Design systems, design-to-code tooling, and product architecture.</p>
                  <div className="work-list">
                    {caseStudies.map((study) => (
                      <article key={study.slug} className="work-card">
                        <Link
                          className="work-item"
                          href={`/work/${study.slug}/`}
                          onClick={() => {
                            unlockAudio();
                            playSound('click');
                            if (workScrollRef.current) {
                              saveWorkScrollTop(workScrollRef.current.scrollTop);
                            }
                          }}
                        >
                          <div className="work-card-visual">
                            <CaseIllustration slug={study.slug} variant="card" />
                          </div>
                          <div className="work-item-body">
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
                          </div>
                        </Link>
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
                    Change a token, watch figma-change-triage check Code Connect, lint, contrast, and cross-platform
                    parity, then auto-fix with a semantic token.
                  </p>
                  <TriageSandbox />
                </div>
              </div>
            </div>
          </div>
        </CraftFrame>
      </div>
    </div>
  );
}
