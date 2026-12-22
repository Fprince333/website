const SOUND_KEY = 'lws-sound';
const SOUND_DEFAULT = 'sound-default-on';

type SoundName =
  | 'hover'
  | 'click'
  | 'toggle'
  | 'chime'
  | 'laser'
  | 'hit'
  | 'lock'
  | 'torpedo'
  | 'boom'
  | 'victory';

let context: AudioContext | null = null;
let enabled = true;
let unlockArmed = false;
let victoryClip: HTMLAudioElement | null = null;
let victoryPrimed = false;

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
  if (typeof window === 'undefined') return true;
  if (SOUND_DEFAULT !== 'sound-default-on') return false;
  return localStorage.getItem(SOUND_KEY) !== 'off';
}

export function hydrateSoundPreference() {
  enabled = readSoundPreference();
  if (enabled) armAudioUnlock();
  return enabled;
}

export function armAudioUnlock() {
  if (typeof window === 'undefined' || unlockArmed) return;
  unlockArmed = true;
  const unlock = () => {
    if (enabled) unlockAudio();
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
    window.removeEventListener('touchstart', unlock);
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock);
  window.addEventListener('touchstart', unlock, { passive: true });
}

export function isSoundEnabled() {
  return enabled;
}

function getVictoryClip() {
  if (typeof window === 'undefined') return null;
  if (!victoryClip) {
    victoryClip = new Audio('/audio/great-shot-kid.mp3');
    victoryClip.preload = 'auto';
  }
  return victoryClip;
}

export function unlockAudio() {
  const ctx = getContext();
  if (ctx?.state === 'suspended') void ctx.resume();
  primeVictoryAudio();
}

function primeVictoryAudio() {
  const clip = getVictoryClip();
  if (!clip || victoryPrimed || !clip.paused) return;
  clip.muted = true;
  const attempt = clip.play();
  victoryPrimed = true;
  if (!attempt) {
    clip.pause();
    clip.currentTime = 0;
    clip.muted = false;
    return;
  }
  void attempt
    .then(() => {
      clip.pause();
      clip.currentTime = 0;
      clip.muted = false;
    })
    .catch(() => {
      victoryPrimed = false;
      clip.muted = false;
    });
}

export async function setSoundEnabled(next: boolean) {
  enabled = next;
  localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
  window.dispatchEvent(new Event('lws-sound'));
  if (!next) return;
  unlockAudio();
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

  return playTones(ctx, name);
}

function playTones(ctx: AudioContext, name: SoundName) {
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
  if (name === 'laser') {
    tone(ctx, 920, now, 0.07, 0.03, 'square');
    tone(ctx, 640, now + 0.04, 0.08, 0.024, 'sawtooth');
    return;
  }
  if (name === 'hit') {
    tone(ctx, 140, now, 0.16, 0.05, 'sawtooth');
    tone(ctx, 90, now + 0.04, 0.18, 0.04, 'square');
    return;
  }
  if (name === 'lock') {
    tone(ctx, 740, now, 0.05, 0.025, 'square');
    tone(ctx, 980, now + 0.06, 0.05, 0.022, 'square');
    return;
  }
  if (name === 'torpedo') {
    tone(ctx, 220, now, 0.28, 0.035, 'sawtooth');
    tone(ctx, 480, now + 0.08, 0.22, 0.025, 'triangle');
    return;
  }
  if (name === 'boom') {
    tone(ctx, 80, now, 0.35, 0.06, 'sawtooth');
    tone(ctx, 160, now + 0.05, 0.28, 0.04, 'square');
    return;
  }
  if (name === 'victory') {
    tone(ctx, 523.25, now, 0.14, 0.03, 'triangle');
    tone(ctx, 659.25, now + 0.1, 0.14, 0.028, 'triangle');
    tone(ctx, 783.99, now + 0.2, 0.16, 0.026, 'sine');
    tone(ctx, 1046.5, now + 0.32, 0.28, 0.024, 'sine');
    return;
  }

  tone(ctx, 523.25, now, 0.16, 0.03, 'sine');
  tone(ctx, 659.25, now + 0.08, 0.16, 0.026, 'sine');
  tone(ctx, 783.99, now + 0.16, 0.22, 0.024, 'triangle');
}

export function stopVictoryAudio() {
  if (!victoryClip) return;
  victoryClip.pause();
  victoryClip.currentTime = 0;
  victoryClip.muted = false;
}

export function playVictoryAudio() {
  if (!enabled) return;
  const ctx = getContext();
  if (ctx?.state === 'suspended') void ctx.resume();
  const clip = getVictoryClip();
  if (!clip) {
    playSound('victory');
    return;
  }
  clip.muted = false;
  clip.currentTime = 0;
  const attempt = clip.play();
  if (!attempt) return;
  void attempt.catch(() => {
    playSound('victory');
  });
}
