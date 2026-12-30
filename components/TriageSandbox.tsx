'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { playSound } from '@src/lib/soundEngine';

type AccentChoice = 'cyan' | 'magenta' | 'amber' | 'raw';
type CheckState = 'pass' | 'warn' | 'fail' | 'scanning';
type ScenarioId = 'healthy' | 'raw' | 'contrast' | 'tap' | 'custom';

type SandboxState = {
  accent: AccentChoice;
  rawHex: string;
  lowContrast: boolean;
  radius: number;
  density: 'comfortable' | 'compact';
  tapTarget: number;
};

type Check = {
  id: string;
  label: string;
  state: Exclude<CheckState, 'scanning'>;
  detail: string;
};

type ScenarioPreset = {
  id: Exclude<ScenarioId, 'custom'>;
  label: string;
  tone: 'pass' | 'warn' | 'fail';
  next: SandboxState;
};

const initial: SandboxState = {
  accent: 'cyan',
  rawHex: '#ff2e93',
  lowContrast: false,
  radius: 8,
  density: 'comfortable',
  tapTarget: 44,
};

const scenarios: ScenarioPreset[] = [
  {
    id: 'healthy',
    label: 'Healthy token',
    tone: 'pass',
    next: { ...initial },
  },
  {
    id: 'raw',
    label: 'Raw hex #ff2e93',
    tone: 'fail',
    next: { ...initial, accent: 'raw', rawHex: '#ff2e93' },
  },
  {
    id: 'contrast',
    label: 'Low-contrast magenta',
    tone: 'fail',
    next: { ...initial, accent: 'magenta', lowContrast: true },
  },
  {
    id: 'tap',
    label: 'Kiosk target < 44px',
    tone: 'warn',
    next: { ...initial, density: 'compact', tapTarget: 36 },
  },
];

const accentOptions: { id: AccentChoice; label: string; swatch: string }[] = [
  { id: 'cyan', label: 'cyan', swatch: '#5ce1ff' },
  { id: 'magenta', label: 'magenta', swatch: '#ff7ad9' },
  { id: 'amber', label: 'amber', swatch: '#ffc56b' },
  { id: 'raw', label: 'raw hex', swatch: '#ff2e93' },
];

function relativeLuminance(hex: string) {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((index) => {
    const channel = parseInt(value.slice(index, index + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string) {
  const lighter = Math.max(relativeLuminance(a), relativeLuminance(b));
  const darker = Math.min(relativeLuminance(a), relativeLuminance(b));
  return (lighter + 0.05) / (darker + 0.05);
}

function previewAccent(state: SandboxState) {
  if (state.accent === 'raw') return state.rawHex;
  if (state.accent === 'magenta') return state.lowContrast ? '#6a3d5c' : '#ff7ad9';
  if (state.accent === 'amber') return '#ffc56b';
  return '#5ce1ff';
}

function evaluate(state: SandboxState): { checks: Check[]; ratio: number } {
  const accent = previewAccent(state);
  const surface = '#0d081c';
  const ratio = contrast(accent, surface);
  const tokenOk = state.accent !== 'raw';
  const contrastOk = ratio >= 4.5;
  const tapOk = state.tapTarget >= 44;

  return {
    ratio,
    checks: [
      {
        id: 'connect',
        label: 'Figma Code Connect',
        state: 'pass',
        detail: '19 component mappings link Figma components to the shared library.',
      },
      {
        id: 'token',
        label: 'Token lint',
        state: tokenOk ? 'pass' : 'fail',
        detail: tokenOk
          ? 'Uses a semantic accent token.'
          : `Raw hex ${state.rawHex} skips semantic tokens.`,
      },
      {
        id: 'contrast',
        label: 'WCAG contrast',
        state: contrastOk ? 'pass' : 'fail',
        detail: `Accent on raised surface is ${ratio.toFixed(2)}:1 (AA minimum: 4.50:1).`,
      },
      {
        id: 'parity',
        label: 'React Web + React Native parity',
        state: state.density === 'compact' && !tapOk ? 'warn' : 'pass',
        detail:
          state.density === 'compact' && !tapOk
            ? 'Compact density dropped the kiosk button below 44px.'
            : 'Web and React Native previews share radius, density, and accent tokens.',
      },
      {
        id: 'tap',
        label: 'Kiosk tap target',
        state: tapOk ? 'pass' : 'warn',
        detail: tapOk
          ? `Touch target is ${state.tapTarget}px (meets 44px kiosk minimum).`
          : `Touch target is ${state.tapTarget}px (under 44px kiosk minimum).`,
      },
    ],
  };
}

type TapFeedback = {
  surface: 'web' | 'kiosk';
  tone: 'pass' | 'warn' | 'fail';
  message: string;
  count: number;
};

export function TriageSandbox() {
  const [state, setState] = useState<SandboxState>(initial);
  const [activeScenario, setActiveScenario] = useState<ScenarioId>('healthy');
  const initialEval = useMemo(() => evaluate(initial), []);
  const [checks, setChecks] = useState<Check[]>(initialEval.checks);
  const [ratio, setRatio] = useState<number>(initialEval.ratio);
  const [running, setRunning] = useState(false);
  const [resolvedCount, setResolvedCount] = useState(initialEval.checks.length);
  const [tapFeedback, setTapFeedback] = useState<TapFeedback | null>(null);
  const runIdRef = useRef(0);

  useEffect(
    () => () => {
      runIdRef.current += 1;
    },
    [],
  );

  const accent = previewAccent(state);
  const failCount = checks.filter((check) => check.state === 'fail').length;
  const warnCount = checks.filter((check) => check.state === 'warn').length;
  const passCount = checks.length - failCount - warnCount;
  const needsFix = failCount > 0 || warnCount > 0;
  const verdictTone: 'pass' | 'warn' | 'fail' | 'scanning' = running
    ? 'scanning'
    : failCount > 0
      ? 'fail'
      : warnCount > 0
        ? 'warn'
        : 'pass';

  const tokenDiff = useMemo(() => {
    const accentIssue =
      state.accent === 'raw' ? 'lint fail' : state.lowContrast || ratio < 4.5 ? 'low contrast' : null;
    const tapIssue = state.tapTarget < 44 ? '< 44px' : null;
    return [
      {
        token: '--accent',
        value: state.accent === 'raw' ? state.rawHex : state.lowContrast ? '#6a3d5c (override)' : `accent.${state.accent}`,
        issue: accentIssue,
        severity: accentIssue ? ('fail' as const) : ('pass' as const),
      },
      {
        token: '--radius-control',
        value: `${state.radius}px`,
        issue: null,
        severity: 'pass' as const,
      },
      {
        token: '--density',
        value: state.density,
        issue: null,
        severity: 'pass' as const,
      },
      {
        token: '--tap-target',
        value: `${state.tapTarget}px`,
        issue: tapIssue,
        severity: tapIssue ? ('warn' as const) : ('pass' as const),
      },
    ];
  }, [state, ratio]);

  async function runTriage(next = state, animate = true) {
    const runId = ++runIdRef.current;
    const result = evaluate(next);
    setChecks(result.checks);
    setRatio(result.ratio);

    const reduceMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animate || reduceMotion) {
      setResolvedCount(result.checks.length);
      setRunning(false);
      return;
    }

    setRunning(true);
    setResolvedCount(0);
    playSound('click');

    for (let index = 1; index <= result.checks.length; index += 1) {
      await new Promise((resolve) => setTimeout(resolve, 110));
      if (runIdRef.current !== runId) return;
      setResolvedCount(index);
    }

    if (runIdRef.current !== runId) return;
    setRunning(false);
    playSound('information');
  }

  function applyScenario(preset: ScenarioPreset) {
    setActiveScenario(preset.id);
    setState(preset.next);
    setTapFeedback(null);
    void runTriage(preset.next, true);
  }

  function updateCustom(patch: Partial<SandboxState>) {
    const next: SandboxState = { ...state, ...patch };
    setActiveScenario('custom');
    setState(next);
    setTapFeedback(null);
    void runTriage(next, false);
  }

  function autoFix() {
    const next: SandboxState = {
      ...state,
      accent: state.accent === 'raw' ? 'magenta' : state.accent,
      lowContrast: false,
      tapTarget: Math.max(state.tapTarget, 44),
    };
    setActiveScenario(
      next.accent === initial.accent && next.radius === initial.radius && next.density === initial.density && next.tapTarget === initial.tapTarget
        ? 'healthy'
        : 'custom',
    );
    setState(next);
    setTapFeedback(null);
    void runTriage(next, true);
  }

  function testPreviewSurface(surface: 'web' | 'kiosk') {
    const label = surface === 'web' ? 'Web' : 'RN · Kiosk';
    let tone: TapFeedback['tone'] = 'pass';
    let message = '';

    if (state.accent === 'raw') {
      tone = 'fail';
      message = `${label} press flagged · raw hex ${state.rawHex} fails token lint.`;
      playSound('error');
    } else if (ratio < 4.5) {
      tone = 'fail';
      message = `${label} press flagged · ${ratio.toFixed(2)}:1 contrast is below 4.50:1 AA.`;
      playSound('error');
    } else if (surface === 'kiosk' && state.tapTarget < 44) {
      tone = 'warn';
      message = `RN · Kiosk press warning · ${state.tapTarget}px target is under the 44px minimum.`;
      playSound('warning');
    } else if (surface === 'kiosk') {
      message = `RN · Kiosk press OK · ${state.tapTarget}px target · ${ratio.toFixed(2)}:1 AA · accent.${state.accent}.`;
      playSound('information');
    } else {
      message = `Web press OK · ${state.density} · ${state.radius}px radius · ${ratio.toFixed(2)}:1 AA.`;
      playSound('click');
    }

    setTapFeedback((prev) => ({
      surface,
      tone,
      message,
      count: (prev?.count ?? 0) + 1,
    }));
  }

  const verdictLabel = running
    ? `SCANNING ${resolvedCount}/${checks.length}`
    : failCount > 0
      ? `${passCount}/${checks.length} PASS · ${failCount} FAIL`
      : warnCount > 0
        ? `${passCount}/${checks.length} PASS · ${warnCount} WARN`
        : `${checks.length}/${checks.length} CHECKS PASS`;

  return (
    <div className="triage">
      <div className="triage-toolbar">
        <div className="scenario-strip" role="group" aria-label="Figma change scenarios">
          {scenarios.map((preset) => {
            const active = activeScenario === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                className={active ? 'scenario-pill is-active' : 'scenario-pill'}
                aria-pressed={active}
                onClick={() => applyScenario(preset)}
              >
                <span className="scenario-dot" data-tone={preset.tone} aria-hidden="true" />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        <div className="triage-verdict" data-tone={verdictTone}>
          <div className="triage-verdict-meta" aria-live="polite">
            <span className="verdict-dot" aria-hidden="true" />
            <span className="mono verdict-text">{verdictLabel}</span>
            <span className="mono triage-skill-tag">figma-change-triage</span>
          </div>
          <div className="triage-verdict-actions">
            {needsFix && !running ? (
              <button className="btn btn-primary triage-action-btn" type="button" onClick={autoFix}>
                Auto-fix token
              </button>
            ) : (
              <button
                className="btn triage-action-btn"
                type="button"
                disabled={running}
                onClick={() => void runTriage(state, true)}
              >
                {running ? 'Running…' : 'Re-run triage'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="triage-grid">
        <section className="triage-panel triage-panel-controls" aria-labelledby="figma-controls-heading">
          <div className="triage-panel-head">
            <h3 id="figma-controls-heading">Token controls</h3>
            <span className="mono triage-panel-kicker">
              {activeScenario === 'custom' ? 'CUSTOM DIFF' : 'PRESET'}
            </span>
          </div>

          <div className="triage-field-group">
            <span className="triage-field-label">Accent token</span>
            <div className="swatch-grid" role="group" aria-label="Accent token">
              {accentOptions.map((option) => {
                const selected = state.accent === option.id && !state.lowContrast;
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={selected ? 'swatch-btn is-active' : 'swatch-btn'}
                    aria-pressed={selected}
                    onClick={() => {
                      playSound('click');
                      updateCustom({ accent: option.id, lowContrast: false });
                    }}
                  >
                    <span className="swatch-chip" style={{ background: option.swatch }} aria-hidden="true" />
                    <span className="mono">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="triage-field-group">
            <span className="triage-field-label">Spacing density</span>
            <div className="density-toggle" role="group" aria-label="Spacing density">
              {(['comfortable', 'compact'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={state.density === mode ? 'density-btn is-active' : 'density-btn'}
                  aria-pressed={state.density === mode}
                  onClick={() => {
                    playSound('click');
                    updateCustom({ density: mode });
                  }}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <label htmlFor="triage-radius">
            <span className="triage-field-label">
              <span>Corner radius</span>
              <span className="mono">{state.radius}px</span>
            </span>
            <input
              id="triage-radius"
              name="triage-radius"
              type="range"
              min={0}
              max={20}
              value={state.radius}
              aria-valuetext={`${state.radius}px`}
              style={{ '--fill': state.radius / 20 } as CSSProperties}
              onChange={(event) => updateCustom({ radius: Number(event.target.value) })}
            />
          </label>

          <label htmlFor="triage-tap-target">
            <span className="triage-field-label">
              <span>Kiosk tap target</span>
              <span className={state.tapTarget < 44 ? 'mono is-warn-text' : 'mono'}>{state.tapTarget}px</span>
            </span>
            <input
              id="triage-tap-target"
              name="triage-tap-target"
              type="range"
              min={32}
              max={56}
              step={2}
              value={state.tapTarget}
              aria-valuetext={`${state.tapTarget}px`}
              style={{ '--fill': (state.tapTarget - 32) / 24 } as CSSProperties}
              onChange={(event) => updateCustom({ tapTarget: Number(event.target.value) })}
            />
          </label>
        </section>

        <section className="triage-panel triage-panel-checks" aria-labelledby="agent-triage-heading">
          <div className="triage-panel-head">
            <h3 id="agent-triage-heading">Agent triage</h3>
            <span className="mono triage-panel-kicker">CHECKS</span>
          </div>
          <ul className="check-list">
            {checks.map((check, index) => {
              const displayState: CheckState = running && index >= resolvedCount ? 'scanning' : check.state;
              return (
                <li key={check.id} data-state={displayState}>
                  <div className="check-head">
                    <strong>{check.label}</strong>
                    <span className="check-badge">{displayState === 'scanning' ? 'scan' : displayState}</span>
                  </div>
                  <p>{check.detail}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="triage-panel triage-panel-preview" aria-labelledby="preview-heading">
          <div className="triage-panel-head">
            <h3 id="preview-heading">Live preview</h3>
            <span className={ratio < 4.5 ? 'mono triage-ratio is-fail' : 'mono triage-ratio'}>
              {ratio.toFixed(2)}:1 AA
            </span>
          </div>
          <div className="preview-pair">
            <div
              className={
                tapFeedback?.surface === 'web'
                  ? `preview-surface is-tested is-tone-${tapFeedback.tone}`
                  : 'preview-surface'
              }
              style={{
                ['--preview-accent' as string]: accent,
                ['--preview-radius' as string]: `${state.radius}px`,
                ['--preview-pad' as string]: state.density === 'compact' ? '0.6rem' : '0.85rem',
              }}
            >
              <div className="preview-surface-head">
                <p className="mono">Web</p>
                <span className="mono preview-spec">{state.density}</span>
              </div>
              <button
                type="button"
                className="preview-button"
                style={{ minHeight: state.tapTarget }}
                onClick={() => testPreviewSurface('web')}
              >
                Continue
              </button>
            </div>
            <div
              className={
                tapFeedback?.surface === 'kiosk'
                  ? `preview-surface preview-kiosk is-tested is-tone-${tapFeedback.tone}`
                  : 'preview-surface preview-kiosk'
              }
              style={{
                ['--preview-accent' as string]: accent,
                ['--preview-radius' as string]: `${state.radius}px`,
                ['--preview-pad' as string]: state.density === 'compact' ? '0.6rem' : '0.85rem',
              }}
            >
              <div className="preview-surface-head">
                <p className="mono">RN · Kiosk</p>
                <span className={state.tapTarget < 44 ? 'mono preview-spec is-warn' : 'mono preview-spec'}>
                  {state.tapTarget}px
                </span>
              </div>
              <button
                type="button"
                className="preview-button"
                style={{ minHeight: state.tapTarget }}
                onClick={() => testPreviewSurface('kiosk')}
              >
                Continue
              </button>
            </div>
          </div>
          <p
            key={tapFeedback ? `${tapFeedback.surface}-${tapFeedback.count}` : 'idle'}
            className="preview-tap-readout mono"
            data-tone={tapFeedback?.tone ?? 'idle'}
            aria-live="polite"
          >
            {tapFeedback?.message ?? 'Tap either Continue button to test contrast and tap-target rules.'}
          </p>
          <table className="token-table">
            <caption>Semantic token diff</caption>
            <tbody>
              {tokenDiff.map((row) => (
                <tr key={row.token} data-severity={row.severity}>
                  <td data-label="Token">
                    <code>{row.token}</code>
                  </td>
                  <td data-label="Value">
                    <span className="token-val-wrap">
                      <code>{row.value}</code>
                      {row.issue ? <span className="token-flag">{row.issue}</span> : null}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
