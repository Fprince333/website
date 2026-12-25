export type CockpitPanel = 'work' | 'agent' | 'lab';
export type CockpitModule = CockpitPanel | 'trench';

export type CockpitAction =
  | { type: 'toggle-module'; module: CockpitModule; viaKeyboard?: boolean }
  | { type: 'open-panel'; panel: CockpitPanel; viaKeyboard?: boolean }
  | { type: 'go-horizon'; viaKeyboard?: boolean };

const ACTION_EVENT = 'lws-cockpit-action';
const STATE_EVENT = 'lws-cockpit-state';

let activeModule: CockpitModule | null = null;
let pendingTarget: CockpitModule | null = null;
let savedWorkScrollTop = 0;

export function getActiveCockpitModule(): CockpitModule | null {
  return activeModule;
}

export function setActiveCockpitModule(next: CockpitModule | null) {
  if (activeModule === next) return;
  activeModule = next;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(STATE_EVENT));
  }
}

export function subscribeCockpitModule(listener: () => void) {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(STATE_EVENT, listener);
  return () => window.removeEventListener(STATE_EVENT, listener);
}

export function setPendingCockpitTarget(target: CockpitModule | null) {
  pendingTarget = target;
}

export function peekPendingCockpitTarget(): CockpitModule | null {
  return pendingTarget;
}

export function consumePendingCockpitTarget(): CockpitModule | null {
  const value = pendingTarget;
  pendingTarget = null;
  return value;
}

export function saveWorkScrollTop(top: number) {
  savedWorkScrollTop = Math.max(0, top);
}

export function getSavedWorkScrollTop() {
  return savedWorkScrollTop;
}

export function dispatchCockpitAction(action: CockpitAction) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<CockpitAction>(ACTION_EVENT, { detail: action }));
}

export function listenCockpitActions(handler: (action: CockpitAction) => void) {
  if (typeof window === 'undefined') return () => undefined;
  const listener = (event: Event) => {
    handler((event as CustomEvent<CockpitAction>).detail);
  };
  window.addEventListener(ACTION_EVENT, listener);
  return () => window.removeEventListener(ACTION_EVENT, listener);
}

export function targetHash(module: CockpitModule | null): string {
  if (module === 'work') return '/#work';
  if (module === 'agent') return '/#agent';
  if (module === 'lab') return '/#triage';
  return '/';
}
