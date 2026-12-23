'use client';

import { useMemo, useState } from 'react';
import { playSound } from '@src/lib/soundEngine';

type AccentChoice = 'cyan' | 'magenta' | 'amber' | 'raw';
type CheckState = 'pass' | 'warn' | 'fail' | 'idle';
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
  state: CheckState;
  detail: string;
};

const initial: SandboxState = {
  accent: 'cyan',
  rawHex: '#ff2e93',
  lowContrast: false,
  radius: 8,
  density: 'comfortable',
  tapTarget: 44,
};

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

function evaluate(state: SandboxState): Check[] {
  const accent = previewAccent(state);
  const surface = '#0d081c';
  const ratio = contrast(accent, surface);
  const tokenOk = state.accent !== 'raw';
  const contrastOk = ratio >= 4.5;
  const tapOk = state.tapTarget >= 44;

  return [
    {
      id: 'connect',
      label: 'Figma Code Connect',
      state: 'pass',
      detail: '19 component mappings are in place for the shared library.',
    },
    {
      id: 'token',
      label: 'Token-boundary lint',
      state: tokenOk ? 'pass' : 'fail',
      detail: tokenOk
        ? 'The change uses a semantic accent token.'
        : `Raw hex ${state.rawHex} bypasses the token boundary.`,
    },
    {
      id: 'contrast',
      label: 'WCAG contrast',
      state: contrastOk ? 'pass' : 'fail',
      detail: `Accent on the raised surface is ${ratio.toFixed(2)}:1. AA text needs 4.5:1.`,
    },
    {
      id: 'parity',
      label: 'React Web + React Native parity',
      state: state.density === 'compact' && state.tapTarget < 44 ? 'warn' : 'pass',
      detail: 'Web and React Native previews read the same radius, density, and accent token.',
    },
    {
      id: 'tap',
      label: 'Kiosk tap target',
      state: tapOk ? 'pass' : 'warn',
      detail: tapOk ? 'Tap target is at least 44px.' : `Tap target is ${state.tapTarget}px, under the 44px floor.`,
    },
  ];
}

export function TriageSandbox() {
  const [state, setState] = useState<SandboxState>(initial);
  const [activeScenario, setActiveScenario] = useState<ScenarioId>('healthy');
  const [checks, setChecks] = useState<Check[]>(() => evaluate(initial));
  const [running, setRunning] = useState(false);
  const [visible, setVisible] = useState(5);

  const accent = previewAccent(state);
  const failing = checks.some((check) => check.state === 'fail' || check.state === 'warn');

  const tokenDiff = useMemo(
    () => [
      { token: '--accent', value: state.accent === 'raw' ? state.rawHex : `accent.${state.accent}` },
      { token: '--radius-control', value: `${state.radius}px` },
      { token: '--density', value: state.density },
      { token: '--tap-target', value: `${state.tapTarget}px` },
    ],
    [state],
  );

  async function runTriage(next = state) {
    setRunning(true);
    setVisible(0);
    playSound('click');
    const result = evaluate(next);
    for (let index = 1; index <= result.length; index += 1) {
      await new Promise((resolve) => setTimeout(resolve, 180));
      setVisible(index);
    }
    setChecks(result);
    setRunning(false);
    playSound('chime');
  }

  function apply(next: SandboxState, scenario: ScenarioId) {
    setActiveScenario(scenario);
    setState(next);
    void runTriage(next);
  }

  function autoFix() {
    const next: SandboxState = {
      ...state,
      accent: state.accent === 'raw' ? 'magenta' : state.accent,
      lowContrast: false,
      tapTarget: Math.max(state.tapTarget, 44),
    };
    apply(next, 'custom');
  }

  return (
    <div className="triage">
      <section className="triage-panel" aria-labelledby="figma-event-heading">
        <h3 id="figma-event-heading">Figma change event</h3>
        <div className="scenario-list">
          <button
            type="button"
            className={activeScenario === 'healthy' ? 'is-active' : undefined}
            aria-pressed={activeScenario === 'healthy'}
            onClick={() => apply({ ...initial }, 'healthy')}
          >
            Healthy token update
          </button>
          <button
            type="button"
            className={activeScenario === 'raw' ? 'is-active' : undefined}
            aria-pressed={activeScenario === 'raw'}
            onClick={() => apply({ ...state, accent: 'raw', rawHex: '#ff2e93' }, 'raw')}
          >
            Raw hex #ff2e93 bypasses token boundary
          </button>
          <button
            type="button"
            className={activeScenario === 'contrast' ? 'is-active' : undefined}
            aria-pressed={activeScenario === 'contrast'}
            onClick={() => apply({ ...state, accent: 'magenta', lowContrast: true }, 'contrast')}
          >
            Low-contrast magenta on surface
          </button>
          <button
            type="button"
            className={activeScenario === 'tap' ? 'is-active' : undefined}
            aria-pressed={activeScenario === 'tap'}
            onClick={() => apply({ ...state, density: 'compact', tapTarget: 36 }, 'tap')}
          >
            Compact kiosk tap target &lt; 44px
          </button>
        </div>

        <div className="triage-controls">
          <label>
            <span className="triage-field-label">Accent token</span>
            <select
              value={state.accent}
              onChange={(event) => {
                setActiveScenario('custom');
                setState({ ...state, accent: event.target.value as AccentChoice, lowContrast: false });
              }}
            >
              <option value="cyan">accent.cyan</option>
              <option value="magenta">accent.magenta</option>
              <option value="amber">accent.amber</option>
              <option value="raw">raw hex</option>
            </select>
          </label>
          <label>
            <span className="triage-field-label">
              Corner radius <span className="mono">{state.radius}px</span>
            </span>
            <input
              type="range"
              min={0}
              max={20}
              value={state.radius}
              onChange={(event) => {
                setActiveScenario('custom');
                setState({ ...state, radius: Number(event.target.value) });
              }}
            />
          </label>
          <label>
            <span className="triage-field-label">Spacing density</span>
            <select
              value={state.density}
              onChange={(event) => {
                setActiveScenario('custom');
                setState({ ...state, density: event.target.value as SandboxState['density'] });
              }}
            >
              <option value="comfortable">comfortable</option>
              <option value="compact">compact</option>
            </select>
          </label>
        </div>
        <button className="btn" type="button" onClick={() => void runTriage()}>
          Run triage
        </button>
      </section>

      <section className="triage-panel" aria-labelledby="agent-triage-heading">
        <div className="triage-panel-head">
          <h3 id="agent-triage-heading">Agent triage</h3>
          <p className="mono triage-skill-tag">figma-change-triage</p>
        </div>
        <ul className="check-list">
          {checks.slice(0, visible).map((check) => (
            <li key={check.id} data-state={check.state}>
              <div className="check-head">
                <strong>{check.label}</strong>
                <span>{check.state}</span>
              </div>
              <p>{check.detail}</p>
            </li>
          ))}
        </ul>
        {running ? <p className="mono">Running triage pass…</p> : null}
        {failing && !running ? (
          <button className="btn btn-primary" type="button" onClick={autoFix}>
            Auto-fix with semantic token
          </button>
        ) : null}
      </section>

      <section className="triage-panel" aria-labelledby="preview-heading">
        <h3 id="preview-heading">Live preview</h3>
        <div className="preview-pair">
          <div
            className="preview-surface"
            style={{
              ['--preview-accent' as string]: accent,
              ['--preview-radius' as string]: `${state.radius}px`,
              ['--preview-pad' as string]: state.density === 'compact' ? '0.45rem' : '0.75rem',
            }}
          >
            <p className="mono">React Web</p>
            <button type="button" className="preview-button" style={{ minHeight: state.tapTarget }}>
              Continue
            </button>
          </div>
          <div
            className="preview-surface preview-kiosk"
            style={{
              ['--preview-accent' as string]: accent,
              ['--preview-radius' as string]: `${state.radius}px`,
              ['--preview-pad' as string]: state.density === 'compact' ? '0.45rem' : '0.75rem',
            }}
          >
            <p className="mono">React Native / Kiosk</p>
            <button type="button" className="preview-button" style={{ minHeight: state.tapTarget }}>
              Continue
            </button>
          </div>
        </div>
        <table className="token-table">
          <caption>Semantic token diff</caption>
          <tbody>
            {tokenDiff.map((row) => (
              <tr key={row.token}>
                <td data-label="Token">
                  <code>{row.token}</code>
                </td>
                <td data-label="Value">
                  <code>{row.value}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
