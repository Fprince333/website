'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CraftFrame } from '@/components/CraftFrame';
import {
  dispatchCockpitAction,
  getActiveCockpitModule,
  setPendingCockpitTarget,
  subscribeCockpitModule,
  targetHash,
  type CockpitModule,
} from '@src/lib/cockpitNav';
import { playSound, unlockAudio } from '@src/lib/soundEngine';

const modules: Array<{ id: CockpitModule; label: string; shortcut: string }> = [
  { id: 'work', label: 'Work', shortcut: '1' },
  { id: 'agent', label: 'Ask Agent', shortcut: '2' },
  { id: 'lab', label: 'Figma Lab', shortcut: '3' },
  { id: 'trench', label: 'Trench Run', shortcut: '4' },
];

function ModuleIcon({ id }: { id: CockpitModule }) {
  if (id === 'work') {
    return (
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="2.5" y="4.5" width="13" height="10" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M6.5 4.5V3.6A1.1 1.1 0 0 1 7.6 2.5h2.8A1.1 1.1 0 0 1 11.5 3.6v.9"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    );
  }
  if (id === 'agent') {
    return (
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path
          d="M3.2 4.2h11.6v7.2H8.1L4.4 14.2v-2.8H3.2V4.2Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'lab') {
    return (
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path
          d="M7.2 2.6h3.6v3.1l3.4 6.2a1.4 1.4 0 0 1-1.2 2.1H5a1.4 1.4 0 0 1-1.2-2.1l3.4-6.2V2.6Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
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

const getServerSnapshot = (): CockpitModule | null => null;

export function CockpitDock() {
  const pathname = usePathname();
  const router = useRouter();
  const onHome = pathname === '/';
  const onWorkDetail = pathname.startsWith('/work/');
  const homeActive = useSyncExternalStore(subscribeCockpitModule, getActiveCockpitModule, getServerSnapshot);
  const keyboardNavRef = useRef(false);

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

  useEffect(() => {
    if (!onHome) {
      router.prefetch('/');
    }
  }, [onHome, router]);

  const selectModule = useCallback(
    (id: CockpitModule, viaKeyboard = false) => {
      if (onHome) {
        dispatchCockpitAction({ type: 'toggle-module', module: id, viaKeyboard });
        return;
      }
      unlockAudio();
      playSound('click');
      setPendingCockpitTarget(id);
      router.push(targetHash(id), { scroll: false });
    },
    [onHome, router],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (document.body.classList.contains('trench-locked')) return;
      if (event.key === '1') selectModule('work', true);
      if (event.key === '2') selectModule('agent', true);
      if (event.key === '3') selectModule('lab', true);
      if (event.key === '4') selectModule('trench', true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectModule]);

  const activeModule: CockpitModule | null = onHome ? homeActive : onWorkDetail ? 'work' : null;

  const activeIndex = modules.findIndex((module) => module.id === activeModule);

  return (
    <CraftFrame className="cockpit-dock">
      <nav aria-label="Cockpit command deck">
        <div className="cockpit-dock-keys">
          <span
            className={activeIndex >= 0 ? 'dock-slider is-visible' : 'dock-slider'}
            aria-hidden="true"
            style={{ '--dock-index': Math.max(0, activeIndex) } as CSSProperties}
          />
          {modules.map((module) => {
            const active = activeModule === module.id;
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
                  selectModule(module.id, viaKeyboard);
                }}
              >
                <ModuleIcon id={module.id} />
                <span className="dock-label">{module.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </CraftFrame>
  );
}
