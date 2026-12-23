const SOUND_KEY = 'lws-sound';

type SoundName =
  | 'hover'
  | 'click'
  | 'toggle'
  | 'chime'
  | 'deploy'
  | 'retract'
  | 'typing'
  | 'laser'
  | 'hit'
  | 'lock'
  | 'torpedo'
  | 'boom'
  | 'detonate'
  | 'victory'
  | 'ask'
  | 'information';

const SAMPLE_URLS = {
  click: '/static/sound/click.mp3',
  deploy: '/static/sound/deploy.mp3',
  typing: '/static/sound/typing.mp3',
  ask: '/static/sound/ask.mp3',
  error: '/static/sound/error.mp3',
  information: '/static/sound/information.mp3',
  warning: '/static/sound/warning.mp3',
} as const;

type SampleName = keyof typeof SAMPLE_URLS;

const buffers: Partial<Record<SampleName, AudioBuffer>> = {};
const reversedBuffers: Partial<Record<SampleName, AudioBuffer>> = {};
let preloadStarted = false;

let context: AudioContext | null = null;
let enabled = true;
let unlockArmed = false;
let silentUnlockPlayed = false;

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
    window.removeEventListener('touchstart', unlock, true);
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('click', unlock, true);
    window.removeEventListener('keydown', unlock, true);
  };
  window.addEventListener('touchstart', unlock, { capture: true, passive: true });
  window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  window.addEventListener('click', unlock, { capture: true });
  window.addEventListener('keydown', unlock, { capture: true });
}

export function isSoundEnabled() {
  return enabled;
}

export function getAudioContextState() {
  return context?.state ?? 'missing';
}

export function unlockAudio() {
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  if (!silentUnlockPlayed) {
    silentUnlockPlayed = true;
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  }
  void preloadSamples();
}

function buildReversed(ctx: AudioContext, buffer: AudioBuffer) {
  const reversed = ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const input = buffer.getChannelData(channel);
    const output = reversed.getChannelData(channel);
    for (let i = 0; i < input.length; i += 1) output[i] = input[input.length - 1 - i];
  }
  return reversed;
}

async function preloadSamples() {
  const ctx = getContext();
  if (!ctx || preloadStarted) return;
  preloadStarted = true;
  await Promise.all(
    (Object.keys(SAMPLE_URLS) as SampleName[]).map(async (name) => {
      try {
        const response = await fetch(SAMPLE_URLS[name]);
        if (!response.ok) return;
        const data = await response.arrayBuffer();
        const decoded = await ctx.decodeAudioData(data.slice(0));
        buffers[name] = decoded;
        if (name === 'deploy') {
          reversedBuffers[name] = buildReversed(ctx, decoded);
        }
      } catch {
        preloadStarted = false;
      }
    }),
  );
}

function playSample(name: SampleName, reverse = false) {
  const ctx = getContext();
  const buffer = ctx ? buffers[name] : undefined;
  if (ctx && buffer) {
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = 0.6;
    if (reverse) {
      let reversed = reversedBuffers[name];
      if (!reversed) {
        reversed = buildReversed(ctx, buffer);
        reversedBuffers[name] = reversed;
      }
      source.buffer = reversed;
    } else {
      source.buffer = buffer;
    }
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);
    return;
  }
  const audio = new Audio(SAMPLE_URLS[name]);
  audio.volume = 0.6;
  void audio.play().catch(() => undefined);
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
  unlockAudio();
  const ctx = getContext();
  if (ctx?.state === 'suspended') void ctx.resume();

  if (name === 'click') {
    playSample('click');
    return;
  }
  if (name === 'chime' || name === 'deploy') {
    playSample('deploy');
    return;
  }
  if (name === 'retract') {
    playSample('deploy', true);
    return;
  }
  if (name === 'typing') {
    playSample('typing');
    return;
  }
  if (name === 'ask' || name === 'information') {
    playSample(name);
    return;
  }

  if (!ctx) return;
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
  if (name === 'detonate') {
    tone(ctx, 48, now, 0.7, 0.08, 'sawtooth');
    tone(ctx, 72, now + 0.04, 0.55, 0.05, 'square');
    tone(ctx, 140, now + 0.08, 0.4, 0.03, 'triangle');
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
