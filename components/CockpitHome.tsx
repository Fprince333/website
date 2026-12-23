'use client';

import { useEffect, useRef, useState } from 'react';
import { AskAgent } from '@/components/AskAgent';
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
  const [leaving, setLeaving] = useState(false);
  const [trenchBriefing, setTrenchBriefing] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const leaveTimer = useRef<number | null>(null);

  const retractMs = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180);

  const clearLeave = () => {
    if (leaveTimer.current) window.clearTimeout(leaveTimer.current);
    leaveTimer.current = null;
    setLeaving(false);
  };

  const afterRetract = (hasOutgoing: boolean, next: () => void) => {
    clearLeave();
    const wait = hasOutgoing ? retractMs() : 0;
    if (!wait) {
      next();
      return;
    }
    setLeaving(true);
    playSound('retract');
    leaveTimer.current = window.setTimeout(() => {
      setLeaving(false);
      next();
    }, wait);
  };

  const showPanel = (next: Panel) => {
    setPanel(next);
    playSound('deploy');
    playSound('typing');
    const hash = next === 'lab' ? '#triage' : `#${next}`;
    if (window.location.hash !== hash) history.replaceState(null, '', hash);
  };

  const openPanel = (next: Panel, trigger?: HTMLButtonElement | null) => {
    unlockAudio();
    playSound('click');
    if (trigger) lastTrigger.current = trigger;
    if (trenchBriefing) {
      window.dispatchEvent(new Event('lws-close-trench'));
      setTrenchBriefing(false);
    }
    if (panel === next && !leaving) return;
    clearLeave();
    showPanel(next);
  };

  const finishClose = () => {
    setPanel(null);
    setLeaving(false);
    if (window.location.hash) history.replaceState(null, '', window.location.pathname);
    lastTrigger.current?.focus();
  };

  const closePanel = () => {
    playSound('click');
    if (!panel || leaving) return;
    afterRetract(true, finishClose);
  };

  const launchTrench = () => {
    unlockAudio();
    playSound('click');
    if (trenchBriefing) {
      window.dispatchEvent(new Event('lws-close-trench'));
      setTrenchBriefing(false);
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      return;
    }
    clearLeave();
    setPanel(null);
    if (window.location.hash) history.replaceState(null, '', window.location.pathname);
    playSound('deploy');
    window.dispatchEvent(new Event('lws-launch-trench'));
  };

  useEffect(() => {
    const syncHash = () => setPanel(panelFromHash(window.location.hash));
    syncHash();
    window.addEventListener('hashchange', syncHash);
    const openWork = () => setPanel('work');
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
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePanel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (document.body.classList.contains('trench-locked') || trenchBriefing) return;
      if (event.key === '1') openPanel('work');
      if (event.key === '2') openPanel('agent');
      if (event.key === '3') openPanel('lab');
      if (event.key === '4') launchTrench();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [trenchBriefing]);

  const title = panel === 'work' ? 'Selected work' : panel === 'agent' ? 'Ask Agent' : 'Figma Lab';

  return (
    <div className="cockpit-home">
      <section className="hero" aria-labelledby="hero-name">
        <TrenchRun identityHidden={panel !== null || trenchBriefing}>
          <p className="horizon-kicker">DESIGN SYSTEMS · FRONTEND PLATFORM · APPLIED AI</p>
          <h1 id="hero-name">Will Smith</h1>
          <p className="horizon-line">
            I lead frontend architecture and design systems at Higi, writing React and React Native every day, and I direct agents across tools like Figma, GitHub, and Jira.
          </p>
        </TrenchRun>
      </section>

      {panel ? (
        <div className={leaving ? 'hud-panel is-leaving' : 'hud-panel'} role="dialog" aria-modal="true" aria-labelledby="hud-title">
          <CraftFrame className="hud-panel-frame">
            <div className={panel === 'agent' ? 'hud-panel-surface is-agent' : 'hud-panel-surface'}>
            {panel === 'agent' ? null : (
            <div className="hud-panel-bar">
              <h2 id="hud-title">{title}</h2>
              <button ref={closeRef} className="hud-close" type="button" onClick={closePanel}>
                Horizon
              </button>
            </div>
            )}
            <div className={panel === 'agent' ? 'hud-panel-body is-agent' : 'hud-panel-body'} key={panel}>
              {panel === 'work' ? (
                <div className="hud-work">
                  <p className="hud-lead">Design systems, design-to-code tooling, and product architecture.</p>
                  <div className="work-list">
                    {caseStudies.map((study) => (
                      <CraftFrame key={study.slug} className="work-card">
                        <a className="work-item" href={`/work/${study.slug}/`}>
                          <p className="work-card-meta">{study.role}</p>
                          <h3>{study.title}</h3>
                          <p>{study.summary}</p>
                          <ul className="work-card-tags">
                            {study.stack.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                          <span className="work-open">Open case study</span>
                        </a>
                      </CraftFrame>
                    ))}
                  </div>
                  <div className="hud-experience">
                    <h3>Experience</h3>
                    {experience.map((item) => (
                      <article key={item.org} className="hud-role">
                        <p className="mono">{item.period}</p>
                        <div>
                          <h4>{item.org}</h4>
                          <p className="mono">{item.role}</p>
                          <p>{item.body}</p>
                        </div>
                      </article>
                    ))}
                    <p>{earlierCareer}</p>
                  </div>
                </div>
              ) : null}
              {panel === 'agent' ? <AskAgent onClose={closePanel} closeRef={closeRef} /> : null}
              {panel === 'lab' ? (
                <>
                  <p className="hud-lead">
                    Change a token, watch figma-change-triage check Code Connect, lint, contrast, and cross-platform parity, then auto-fix with a semantic token.
                  </p>
                  <TriageSandbox />
                </>
              ) : null}
            </div>
            </div>
          </CraftFrame>
        </div>
      ) : null}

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
                onMouseEnter={() => playSound('hover')}
                onPointerDown={(event) => event.currentTarget.classList.add('is-pressed')}
                onPointerUp={(event) => event.currentTarget.classList.remove('is-pressed')}
                onPointerLeave={(event) => event.currentTarget.classList.remove('is-pressed')}
                onPointerCancel={(event) => event.currentTarget.classList.remove('is-pressed')}
                onClick={(event) => {
                  if (module.id === 'trench') {
                    launchTrench();
                    return;
                  }
                  if (panel === module.id) {
                    closePanel();
                    return;
                  }
                  openPanel(module.id, event.currentTarget);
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
