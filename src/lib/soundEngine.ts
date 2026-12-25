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
  | 'r2Hit'
  | 'lock'
  | 'torpedo'
  | 'boom'
  | 'detonate'
  | 'victory'
  | 'trenchLaunch'
  | 'gunsStopped'
  | 'useForce'
  | 'trenchFail'
  | 'ask'
  | 'information'
  | 'error'
  | 'warning';

const UI_SAMPLE_URLS = {
  click: '/static/sound/click.mp3',
  deploy: '/static/sound/deploy.mp3',
  typing: '/static/sound/typing.mp3',
  ask: '/static/sound/ask.mp3',
  error: '/static/sound/error.mp3',
  information: '/static/sound/information.mp3',
  warning: '/static/sound/warning.mp3',
} as const;

const TRENCH_SAMPLE_URLS = {
  trenchLaser: '/static/sound/trench/laser.mp3',
  trenchTorpedo: '/static/sound/trench/torpedo.mp3',
  trenchBoom: '/static/sound/trench/boom.mp3',
  trenchDetonate: '/static/sound/trench/detonate.mp3',
  trenchHit: '/static/sound/trench/hit.mp3',
  trenchHit2: '/static/sound/trench/hit2.mp3',
  trenchR2Hit: '/static/sound/trench/r2-hit.mp3',
  trenchLock: '/static/sound/trench/lock.mp3',
  trenchEngine: '/static/sound/trench/engine.mp3',
  trenchLaunch: '/static/sound/trench/launch.mp3',
  trenchGunsStopped: '/static/sound/trench/guns-stopped.mp3',
  trenchUseForce: '/static/sound/trench/use-the-force.mp3',
  trenchFail: '/static/sound/trench/fail.mp3',
} as const;

const SAMPLE_URLS = {
  ...UI_SAMPLE_URLS,
  ...TRENCH_SAMPLE_URLS,
} as const;

type UiSampleName = keyof typeof UI_SAMPLE_URLS;
type TrenchSampleName = keyof typeof TRENCH_SAMPLE_URLS;
type SampleName = keyof typeof SAMPLE_URLS;

// 1-sample silent PCM WAV data URI used as fallback if Blob URLs are unavailable
const SILENT_WAV =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const buffers: Partial<Record<SampleName, AudioBuffer>> = {};
const reversedBuffers: Partial<Record<SampleName, AudioBuffer>> = {};
let preloadStarted = false;
let trenchPreloadStarted = false;
let hitVariantIndex = 0;

let context: AudioContext | null = null;
let masterBus: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let silentCarrierUrl: string | null = null;
let unlockAudioEl: HTMLAudioElement | null = null;
let mediaSessionPrimed = false;
let mediaSessionPriming = false;
let gameAudioActive = false;
let visibilityBound = false;
let enabled = true;
let unlockArmed = false;

let engineWanted = false;
let engineSource: AudioBufferSourceNode | null = null;
let engineGain: GainNode | null = null;
let activeVoiceSource: AudioBufferSourceNode | null = null;
let activeVoiceGain: GainNode | null = null;
const activeTrenchSfx = new Set<{ source: AudioBufferSourceNode; gain: GainNode }>();

function getSilentCarrierUrl() {
  if (silentCarrierUrl) return silentCarrierUrl;
  if (typeof window === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return SILENT_WAV;
  }
  try {
    // 0.5s 8kHz 16-bit mono digital silence (all zero PCM samples) keeps iOS AVAudioSession in
    // Playback while Trench Run is active so Web Audio SFX bypass the hardware mute switch.
    const sampleRate = 8000;
    const samples = 4000;
    const dataSize = samples * 2;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);
    const writeAscii = (offset: number, text: string) => {
      for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
    };
    writeAscii(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeAscii(8, 'WAVE');
    writeAscii(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(36, 'data');
    view.setUint32(40, dataSize, true);
    silentCarrierUrl = URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
    return silentCarrierUrl;
  } catch {
    return SILENT_WAV;
  }
}

function setAudioSessionType(type: 'playback' | 'ambient') {
  if (typeof navigator === 'undefined') return;
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession && nav.audioSession.type !== type) {
      nav.audioSession.type = type;
    }
  } catch {
    // Ignore unsupported audioSession implementations
  }
}

function getCarrierElement() {
  if (typeof window === 'undefined') return null;
  if (!unlockAudioEl) {
    unlockAudioEl = new Audio(getSilentCarrierUrl());
    unlockAudioEl.setAttribute('playsinline', '');
    unlockAudioEl.setAttribute('x-webkit-airplay', 'deny');
    if ('disableRemotePlayback' in unlockAudioEl) {
      unlockAudioEl.disableRemotePlayback = true;
    }
    unlockAudioEl.volume = 0.01;
  }
  return unlockAudioEl;
}

function fadeOutAndStop(source: AudioBufferSourceNode, gain: GainNode | null, fadeSec: number) {
  try {
    const ctx = source.context;
    if (gain && fadeSec > 0 && ctx.state === 'running') {
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
      source.stop(now + fadeSec + 0.02);
    } else {
      source.stop();
    }
  } catch {
    // Ignore already-stopped source
  }
}

function stopEngineNode(fadeSec = 0.16) {
  const source = engineSource;
  const gain = engineGain;
  engineSource = null;
  engineGain = null;
  if (!source) return;
  fadeOutAndStop(source, gain, fadeSec);
}

function startEngineNode() {
  if (!engineWanted || !enabled || engineSource) return;
  const ctx = getContext();
  const buffer = buffers.trenchEngine;
  if (!ctx || !buffer) return;
  const launch = () => {
    if (!engineWanted || !enabled || engineSource || ctx.state !== 'running') return;
    try {
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.15, now + 0.28);
      source.connect(gain);
      gain.connect(getMasterBus(ctx));
      source.onended = () => {
        if (engineSource === source) {
          engineSource = null;
          engineGain = null;
        }
      };
      source.start(now);
      engineSource = source;
      engineGain = gain;
    } catch {
      engineSource = null;
      engineGain = null;
    }
  };
  if (ctx.state === 'running') {
    launch();
  } else {
    void ctx.resume().then(launch).catch(() => undefined);
  }
}

export function stopTrenchVoices() {
  const source = activeVoiceSource;
  const gain = activeVoiceGain;
  activeVoiceSource = null;
  activeVoiceGain = null;
  if (!source) return;
  fadeOutAndStop(source, gain, 0.08);
}

export function stopTrenchSfx(fadeSec = 0.08) {
  for (const entry of activeTrenchSfx) {
    fadeOutAndStop(entry.source, entry.gain, fadeSec);
  }
  activeTrenchSfx.clear();
}

export function stopAllTrenchAudio(fadeSec = 0.12) {
  engineWanted = false;
  stopEngineNode(fadeSec);
  stopTrenchVoices();
  stopTrenchSfx(fadeSec);
}

export function setTrenchEngineActive(active: boolean) {
  engineWanted = active;
  if (!active || !enabled) {
    stopEngineNode(0.18);
    return;
  }
  void preloadTrenchSamples();
  startEngineNode();
}

function bindVisibilityGuard() {
  if (typeof document === 'undefined' || visibilityBound) return;
  visibilityBound = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      stopEngineNode(0.05);
      stopTrenchVoices();
      stopTrenchSfx(0.05);
      unlockAudioEl?.pause();
      mediaSessionPrimed = false;
      mediaSessionPriming = false;
    } else if (gameAudioActive && enabled) {
      armAudioUnlock();
      if (engineWanted) startEngineNode();
    }
  });
}

function getContext() {
  if (typeof window === 'undefined') return null;
  if (context && context.state === 'closed') {
    context = null;
    masterBus = null;
    noiseBuffer = null;
    engineSource = null;
    engineGain = null;
    activeVoiceSource = null;
    activeVoiceGain = null;
  }
  if (!context) {
    const Ctor =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (enabled) setAudioSessionType('playback');
    context = new Ctor();
    context.addEventListener?.('statechange', () => {
      if (context && context.state !== 'running' && enabled) {
        mediaSessionPrimed = false;
        armAudioUnlock();
      }
    });
  }
  return context;
}

function getMasterBus(ctx: AudioContext) {
  if (masterBus && masterBus.context === ctx) return masterBus;
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-10, ctx.currentTime);
  compressor.knee.setValueAtTime(18, ctx.currentTime);
  compressor.ratio.setValueAtTime(6, ctx.currentTime);
  compressor.attack.setValueAtTime(0.003, ctx.currentTime);
  compressor.release.setValueAtTime(0.12, ctx.currentTime);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.9, ctx.currentTime);
  master.connect(compressor);
  compressor.connect(ctx.destination);
  masterBus = master;
  return master;
}

function getNoiseBuffer(ctx: AudioContext) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const length = Math.floor(ctx.sampleRate * 0.6);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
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
    if (!enabled) return;
    unlockAudio();
    if (context && context.state === 'running' && mediaSessionPrimed) {
      unlockArmed = false;
      window.removeEventListener('touchstart', unlock, true);
      window.removeEventListener('touchend', unlock, true);
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('click', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    }
  };
  window.addEventListener('touchstart', unlock, { capture: true, passive: true });
  window.addEventListener('touchend', unlock, { capture: true, passive: true });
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

function primeMediaPlaybackSession() {
  if (typeof window === 'undefined' || !enabled) return;
  bindVisibilityGuard();
  const el = getCarrierElement();
  if (!el) return;
  el.loop = gameAudioActive;
  if (gameAudioActive) {
    if (!el.paused || mediaSessionPriming) return;
  } else if (mediaSessionPrimed || mediaSessionPriming) {
    return;
  }
  try {
    mediaSessionPriming = true;
    const attempt = el.play();
    if (attempt) {
      void attempt
        .then(() => {
          mediaSessionPrimed = true;
          mediaSessionPriming = false;
        })
        .catch(() => {
          mediaSessionPriming = false;
        });
    } else {
      mediaSessionPriming = false;
    }
  } catch {
    mediaSessionPriming = false;
  }
}

export function setGameAudioSessionActive(active: boolean) {
  gameAudioActive = active;
  if (typeof window === 'undefined') return;
  if (!active || !enabled) {
    stopAllTrenchAudio(0.14);
    if (unlockAudioEl) {
      unlockAudioEl.loop = false;
      unlockAudioEl.pause();
    }
    mediaSessionPriming = false;
    return;
  }
  setAudioSessionType('playback');
  primeMediaPlaybackSession();
  void preloadTrenchSamples();
}

export function unlockAudio() {
  if (!enabled) return;
  setAudioSessionType('playback');
  primeMediaPlaybackSession();
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state !== 'running') {
    void ctx.resume().catch(() => undefined);
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore if context cannot start yet
    }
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

async function decodeSample(ctx: AudioContext, name: SampleName) {
  if (buffers[name]) return true;
  const response = await fetch(SAMPLE_URLS[name]);
  if (!response.ok) return false;
  const data = await response.arrayBuffer();
  const decoded = await ctx.decodeAudioData(data.slice(0));
  buffers[name] = decoded;
  if (name === 'deploy') {
    reversedBuffers[name] = buildReversed(ctx, decoded);
  }
  if (name === 'trenchEngine' && engineWanted && enabled) {
    startEngineNode();
  }
  return true;
}

async function preloadSamples() {
  const ctx = getContext();
  if (!ctx || preloadStarted) return;
  preloadStarted = true;
  await Promise.all(
    (Object.keys(UI_SAMPLE_URLS) as UiSampleName[]).map(async (name) => {
      try {
        await decodeSample(ctx, name);
      } catch {
        preloadStarted = false;
      }
    }),
  );
}

export async function preloadTrenchSamples() {
  const ctx = getContext();
  if (!ctx || trenchPreloadStarted) return;
  trenchPreloadStarted = true;
  let allOk = true;
  await Promise.all(
    (Object.keys(TRENCH_SAMPLE_URLS) as TrenchSampleName[]).map(async (name) => {
      try {
        const ok = await decodeSample(ctx, name);
        if (!ok) allOk = false;
      } catch {
        allOk = false;
      }
    }),
  );
  if (!allOk) trenchPreloadStarted = false;
}

type SamplePlayOptions = {
  reverse?: boolean;
  volume?: number;
  playbackRate?: number;
  voiceChannel?: boolean;
  trenchSfx?: boolean;
};

function playSampleBuffer(name: SampleName, options: SamplePlayOptions = {}): boolean {
  const ctx = getContext();
  const buffer = ctx ? buffers[name] : undefined;
  if (!ctx || !buffer) return false;
  const { reverse = false, volume = 0.6, playbackRate = 1, voiceChannel = false, trenchSfx = false } = options;

  const startBuffer = () => {
    if (!enabled || !buffer) return;
    if (voiceChannel) stopTrenchVoices();
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.playbackRate.value = playbackRate;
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
    gain.connect(getMasterBus(ctx));
    const entry = trenchSfx ? { source, gain } : null;
    if (entry) activeTrenchSfx.add(entry);
    if (voiceChannel) {
      activeVoiceSource = source;
      activeVoiceGain = gain;
    }
    if (voiceChannel || entry) {
      source.onended = () => {
        if (entry) activeTrenchSfx.delete(entry);
        if (voiceChannel && activeVoiceSource === source) {
          activeVoiceSource = null;
          activeVoiceGain = null;
        }
      };
    }
    source.start(0);
  };

  if (ctx.state === 'running') {
    startBuffer();
  } else {
    void ctx
      .resume()
      .then(startBuffer)
      .catch(() => {
        const audio = new Audio(SAMPLE_URLS[name]);
        audio.volume = volume;
        void audio.play().catch(() => undefined);
      });
  }
  return true;
}

function playSample(name: SampleName, options: SamplePlayOptions = {}) {
  if (playSampleBuffer(name, options)) return;
  const audio = new Audio(SAMPLE_URLS[name]);
  audio.volume = options.volume ?? 0.6;
  void audio.play().catch(() => undefined);
}

export async function setSoundEnabled(next: boolean) {
  enabled = next;
  localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
  window.dispatchEvent(new Event('lws-sound'));
  if (!next) {
    stopEngineNode(0.12);
    stopTrenchVoices();
    stopTrenchSfx(0.08);
    if (unlockAudioEl) {
      unlockAudioEl.loop = false;
      unlockAudioEl.pause();
    }
    mediaSessionPrimed = false;
    mediaSessionPriming = false;
    setAudioSessionType('ambient');
    return;
  }
  unlockAudio();
  if (engineWanted) startEngineNode();
  playSound('toggle');
}

function tone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  gainValue: number,
  type: OscillatorType,
  endFrequency?: number,
) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(getMasterBus(ctx));
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function noiseBurst(
  ctx: AudioContext,
  start: number,
  duration: number,
  gainValue: number,
  startFreq: number,
  endFreq: number,
) {
  const source = ctx.createBufferSource();
  source.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(1.1, start);
  filter.frequency.setValueAtTime(startFreq, start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), start + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(getMasterBus(ctx));
  source.start(start);
  source.stop(start + duration + 0.02);
}

export function playSound(name: SoundName) {
  if (!enabled) return;
  unlockAudio();
  const ctx = getContext();

  if (name === 'click') {
    playSample('click');
    return;
  }
  if (name === 'chime' || name === 'deploy') {
    playSample('deploy');
    return;
  }
  if (name === 'retract') {
    playSample('deploy', { reverse: true });
    return;
  }
  if (name === 'typing') {
    playSample('typing');
    return;
  }
  if (name === 'ask' || name === 'information' || name === 'error' || name === 'warning') {
    playSample(name);
    return;
  }

  // Trench Run authentic SFX with instant synth fallback if a sample is still decoding
  if (name === 'laser') {
    const jitter = 0.96 + Math.random() * 0.08;
    if (playSampleBuffer('trenchLaser', { volume: 0.52, playbackRate: jitter, trenchSfx: true })) return;
  } else if (name === 'torpedo') {
    stopTrenchVoices();
    stopTrenchSfx(0.06);
    if (playSampleBuffer('trenchTorpedo', { volume: 0.78, trenchSfx: true })) return;
  } else if (name === 'boom') {
    const jitter = 0.95 + Math.random() * 0.1;
    if (playSampleBuffer('trenchBoom', { volume: 0.72, playbackRate: jitter, trenchSfx: true })) return;
  } else if (name === 'detonate') {
    setTrenchEngineActive(false);
    stopTrenchVoices();
    stopTrenchSfx(0.06);
    if (playSampleBuffer('trenchDetonate', { volume: 0.85, trenchSfx: true })) return;
  } else if (name === 'hit') {
    const sample: TrenchSampleName = hitVariantIndex % 2 === 0 ? 'trenchHit' : 'trenchHit2';
    hitVariantIndex += 1;
    if (playSampleBuffer(sample, { volume: 0.72, trenchSfx: true })) return;
  } else if (name === 'r2Hit') {
    if (playSampleBuffer('trenchR2Hit', { volume: 0.66, trenchSfx: true })) return;
    return;
  } else if (name === 'lock') {
    if (playSampleBuffer('trenchLock', { volume: 0.42, trenchSfx: true })) return;
  } else if (name === 'trenchLaunch') {
    if (!playSampleBuffer('trenchLaunch', { volume: 0.78, voiceChannel: true })) {
      playSample('deploy');
    }
    return;
  } else if (name === 'gunsStopped') {
    playSampleBuffer('trenchGunsStopped', { volume: 0.78, voiceChannel: true });
    return;
  } else if (name === 'useForce') {
    playSampleBuffer('trenchUseForce', { volume: 0.8, voiceChannel: true });
    return;
  } else if (name === 'trenchFail') {
    if (!playSampleBuffer('trenchFail', { volume: 0.82, voiceChannel: true })) {
      playSample('trenchFail', { volume: 0.82 });
    }
    return;
  }

  if (!ctx) return;
  if (ctx.state === 'running') {
    playTones(ctx, name);
    return;
  }
  void ctx
    .resume()
    .then(() => {
      if (enabled && ctx.state === 'running') playTones(ctx, name);
    })
    .catch(() => undefined);
}

function playTones(ctx: AudioContext, name: SoundName) {
  const now = ctx.currentTime;

  if (name === 'hover') {
    tone(ctx, 880, now, 0.04, 0.035, 'triangle');
    return;
  }
  if (name === 'click') {
    tone(ctx, 480, now, 0.055, 0.14, 'square', 340);
    tone(ctx, 720, now + 0.025, 0.05, 0.1, 'triangle');
    return;
  }
  if (name === 'toggle') {
    tone(ctx, 560, now, 0.075, 0.18, 'triangle');
    tone(ctx, 840, now + 0.05, 0.09, 0.16, 'sine');
    return;
  }
  if (name === 'laser') {
    // Crisp dual-oscillator retro blaster pew audible on phone speakers
    tone(ctx, 1480, now, 0.11, 0.24, 'sawtooth', 280);
    tone(ctx, 980, now + 0.01, 0.09, 0.16, 'square', 220);
    return;
  }
  if (name === 'hit') {
    // Shield impact thud + midrange crunch
    noiseBurst(ctx, now, 0.18, 0.34, 920, 220);
    tone(ctx, 260, now, 0.18, 0.28, 'sawtooth', 92);
    tone(ctx, 175, now + 0.03, 0.2, 0.22, 'square', 75);
    return;
  }
  if (name === 'lock') {
    // Crisp targeting-computer lock chirp
    tone(ctx, 980, now, 0.055, 0.2, 'square');
    tone(ctx, 1420, now + 0.065, 0.06, 0.22, 'square');
    return;
  }
  if (name === 'torpedo') {
    // Proton torpedo launch sweep
    noiseBurst(ctx, now, 0.24, 0.22, 1600, 420);
    tone(ctx, 320, now, 0.14, 0.24, 'sawtooth', 880);
    tone(ctx, 720, now + 0.1, 0.22, 0.22, 'triangle', 260);
    return;
  }
  if (name === 'boom') {
    // Turret explosion: filtered noise burst + mid-low punch
    noiseBurst(ctx, now, 0.3, 0.4, 1200, 180);
    tone(ctx, 340, now, 0.26, 0.28, 'sawtooth', 95);
    tone(ctx, 190, now + 0.03, 0.28, 0.22, 'square', 70);
    return;
  }
  if (name === 'detonate') {
    // Reactor detonation shockwave
    noiseBurst(ctx, now, 0.45, 0.48, 1500, 140);
    tone(ctx, 420, now, 0.45, 0.32, 'sawtooth', 85);
    tone(ctx, 220, now + 0.05, 0.55, 0.28, 'square', 65);
    tone(ctx, 640, now + 0.08, 0.38, 0.18, 'triangle', 160);
    return;
  }
  if (name === 'victory') {
    tone(ctx, 523.25, now, 0.14, 0.2, 'triangle');
    tone(ctx, 659.25, now + 0.1, 0.14, 0.2, 'triangle');
    tone(ctx, 783.99, now + 0.2, 0.16, 0.2, 'sine');
    tone(ctx, 1046.5, now + 0.32, 0.3, 0.22, 'sine');
    return;
  }

  tone(ctx, 523.25, now, 0.16, 0.16, 'sine');
  tone(ctx, 659.25, now + 0.08, 0.16, 0.16, 'sine');
  tone(ctx, 783.99, now + 0.16, 0.22, 0.16, 'triangle');
}
