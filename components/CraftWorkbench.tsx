'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '@/components/ThemeProvider';
import type { AccentName, DensityName, ThemeName } from '@/lib/theme';

type TokenRow = {
  name: string;
  value: string;
  contrast?: string;
};

const TOKEN_NAMES = [
  '--surface-canvas',
  '--surface-raised',
  '--ink',
  '--ink-muted',
  '--accent',
  '--border',
] as const;

function parseColor(input: string): [number, number, number] | null {
  const value = input.trim();
  if (value.startsWith('#')) {
    const hex = value.slice(1);
    const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
    if (full.length < 6) return null;
    return [
      parseInt(full.slice(0, 2), 16),
      parseInt(full.slice(2, 4), 16),
      parseInt(full.slice(4, 6), 16),
    ];
  }
  const rgb = value.match(/rgba?\(([^)]+)\)/);
  if (!rgb) return null;
  const parts = rgb[1].split(',').map((part) => Number(part.trim()));
  if (parts.length < 3 || parts.some((part) => Number.isNaN(part))) return null;
  return [parts[0], parts[1], parts[2]];
}

function luminance([r, g, b]: [number, number, number]) {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(foreground: string, background: string) {
  const fg = parseColor(foreground);
  const bg = parseColor(background);
  if (!fg || !bg) return null;
  const lighter = Math.max(luminance(fg), luminance(bg));
  const darker = Math.min(luminance(fg), luminance(bg));
  return (lighter + 0.05) / (darker + 0.05);
}

function readTokens(): TokenRow[] {
  const styles = getComputedStyle(document.documentElement);
  const canvas = styles.getPropertyValue('--surface-canvas').trim();
  const ink = styles.getPropertyValue('--ink').trim();
  const muted = styles.getPropertyValue('--ink-muted').trim();
  const accent = styles.getPropertyValue('--accent').trim();

  return TOKEN_NAMES.map((name) => {
    const value = styles.getPropertyValue(name).trim();
    let contrast: string | undefined;
    if (name === '--ink') {
      const ratio = contrastRatio(ink, canvas);
      contrast = ratio ? `${ratio.toFixed(2)}:1 vs canvas` : undefined;
    }
    if (name === '--ink-muted') {
      const ratio = contrastRatio(muted, canvas);
      contrast = ratio ? `${ratio.toFixed(2)}:1 vs canvas` : undefined;
    }
    if (name === '--accent') {
      const ratio = contrastRatio(accent, canvas);
      contrast = ratio ? `${ratio.toFixed(2)}:1 vs canvas` : undefined;
    }
    return { name, value, contrast };
  });
}

const tabs = [
  { id: 'tokens', label: 'Tokens' },
  { id: 'primitives', label: 'Primitives' },
] as const;

export function CraftWorkbench() {
  const { theme, accent, density, setTheme, setAccent, setDensity } = useTheme();
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('tokens');
  const [tokens, setTokens] = useState<TokenRow[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const dialogTitleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    setTokens(readTokens());
  }, [theme, accent, density]);

  const dialogWasOpen = useRef(false);
  useEffect(() => {
    if (dialogWasOpen.current && !dialogOpen) {
      openRef.current?.focus();
    }
    dialogWasOpen.current = dialogOpen;
  }, [dialogOpen]);

  useEffect(() => {
    const main = document.getElementById('main');
    if (!dialogOpen) {
      main?.removeAttribute('inert');
      return;
    }
    main?.setAttribute('inert', '');
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDialog();
      }
      if (event.key === 'Tab') {
        const dialog = document.getElementById('craft-dialog');
        if (!dialog) return;
        const focusable = dialog.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      main?.removeAttribute('inert');
    };
  }, [dialogOpen]);

  const themeOptions: ThemeName[] = useMemo(() => ['dark', 'light'], []);
  const accentOptions: AccentName[] = useMemo(() => ['cyan', 'magenta', 'amber'], []);
  const densityOptions: DensityName[] = useMemo(() => ['comfortable', 'compact'], []);

  function closeDialog() {
    setDialogOpen(false);
  }

  function onTabKey(index: number, event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
    setTab(tabs[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="craft">
      <div className="craft-panel">
        <div className="craft-controls">
          <fieldset className="control-group">
            <legend className="control-label">Theme</legend>
            <div className="segment" role="group" aria-label="Theme">
              {themeOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="chip"
                  aria-pressed={theme === option}
                  onClick={() => setTheme(option)}
                >
                  {option === 'dark' ? 'Night' : 'Daylight'}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="control-group">
            <legend className="control-label">Accent</legend>
            <div className="segment" role="group" aria-label="Accent">
              {accentOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="chip"
                  aria-pressed={accent === option}
                  onClick={() => setAccent(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="control-group">
            <legend className="control-label">Density</legend>
            <div className="segment" role="group" aria-label="Density">
              {densityOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="chip"
                  aria-pressed={density === option}
                  onClick={() => setDensity(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div>
          <div className="tab-list" role="tablist" aria-label="Design system craft">
            {tabs.map((item, index) => (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`tab-${item.id}`}
                className="tab"
                aria-selected={tab === item.id}
                aria-controls={`panel-${item.id}`}
                tabIndex={tab === item.id ? 0 : -1}
                onClick={() => setTab(item.id)}
                onKeyDown={(event) => onTabKey(index, event)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === 'tokens' ? (
            <div role="tabpanel" id="panel-tokens" aria-labelledby="tab-tokens">
              <table className="token-table">
                <caption className="control-label">Live semantic tokens</caption>
                <thead>
                  <tr>
                    <th scope="col">Token</th>
                    <th scope="col">Value</th>
                    <th scope="col">Contrast</th>
                  </tr>
                </thead>
                <tbody>
                  {tokens.map((token) => (
                    <tr key={token.name}>
                      <td data-label="Token">
                        <span className="token-name">
                          <span className="swatch" style={{ background: `var(${token.name})` }} aria-hidden="true" />
                          <code>{token.name}</code>
                        </span>
                      </td>
                      <td data-label="Value">
                        <code>{token.value || '—'}</code>
                      </td>
                      <td className="mono" data-label="Contrast">{token.contrast ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div role="tabpanel" id="panel-primitives" aria-labelledby="tab-primitives">
              <div className="primitive-row">
                <button type="button" className="btn btn-primary">
                  Primary action
                </button>
                <button type="button" className="btn btn-ghost">
                  Secondary
                </button>
                <span className="badge badge-ok">Ready</span>
                <span className="badge badge-warn">Review</span>
                <span className="badge badge-info">Draft</span>
                <button
                  ref={openRef}
                  type="button"
                  className="btn"
                  onClick={() => setDialogOpen(true)}
                >
                  Open dialog
                </button>
              </div>
              <p className="primitive-note">
                Tab through these controls to inspect focus rings. Escape closes the dialog and returns focus to the trigger.
              </p>
            </div>
          )}
        </div>
      </div>

      {dialogOpen
        ? createPortal(
        <div className="dialog-backdrop" onClick={closeDialog}>
          <div
            className="dialog"
            id="craft-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id={dialogTitleId}>Accessible dialog</h3>
            <p>
              Focus stays in this dialog until you close it. This primitive uses the same surface, ink, and accent tokens as the rest of the site.
            </p>
            <div className="primitive-row">
              <button
                ref={closeRef}
                type="button"
                className="btn btn-primary"
                onClick={closeDialog}
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body,
      ) : null}
    </div>
  );
}
