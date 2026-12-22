const SOUND_KEY = 'lws-sound';

type SoundName = 'hover' | 'click' | 'toggle' | 'chime';

let context: AudioContext | null = null;
let enabled = false;

function getContext() {
  if (typeof window === 'undefined') return null;
  if (!context) {
    const Ctor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  return context;
}

export function readSoundPreference() {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(SOUND_KEY) === 'on';
}

export function hydrateSoundPreference() {
  enabled = readSoundPreference();
  return enabled;
}

export function isSoundEnabled() {
  return enabled;
}

export async function setSoundEnabled(next: boolean) {
  enabled = next;
  localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
  if (!next) return;
  const ctx = getContext();
  if (ctx?.state === 'suspended') await ctx.resume();
  playSound('toggle');
}

function tone(ctx: AudioContext, frequency: number, start: number, duration: number, gainValue: number, type: OscillatorType) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playSound(name: SoundName) {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const now = ctx.currentTime;

  if (name === 'hover') {
    tone(ctx, 880, now, 0.045, 0.018, 'triangle');
    return;
  }
  if (name === 'click') {
    tone(ctx, 420, now, 0.06, 0.03, 'square');
    tone(ctx, 640, now + 0.03, 0.05, 0.02, 'triangle');
    return;
  }
  if (name === 'toggle') {
    tone(ctx, 520, now, 0.07, 0.028, 'triangle');
    tone(ctx, 780, now + 0.05, 0.08, 0.022, 'sine');
    return;
  }

  tone(ctx, 523.25, now, 0.16, 0.03, 'sine');
  tone(ctx, 659.25, now + 0.08, 0.16, 0.026, 'sine');
  tone(ctx, 783.99, now + 0.16, 0.22, 0.024, 'triangle');
}
