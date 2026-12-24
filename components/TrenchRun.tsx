'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CraftFrame } from '@/components/CraftFrame';
import {
  hydrateSoundPreference,
  isSoundEnabled,
  playSound,
  preloadTrenchSamples,
  setGameAudioSessionActive,
  setSoundEnabled,
  setTrenchEngineActive,
  stopAllTrenchAudio,
  unlockAudio,
} from '@src/lib/soundEngine';

type Mode = 'ambient' | 'briefing' | 'playing' | 'won' | 'lost';

type Obstacle = {
  z: number;
  lane: number;
  kind: 'barrier' | 'strut' | 'turret';
  hit: boolean;
};

type Bolt = { x: number; z: number; wing: number; startX: number; aimX: number; fade: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string };

type Game = {
  distance: number;
  shields: number;
  playerX: number;
  targetX: number;
  roll: number;
  obstacles: Obstacle[];
  bolts: Bolt[];
  particles: Particle[];
  spawnIn: number;
  invuln: number;
  hits: number;
  startedAt: number;
  lockBeep: number;
  torpedo: number;
  flash: number;
  muzzle: number;
  lastShot: number;
  reticleKick: number;
  hitFlash: number;
  detonation: number;
  saidGunsStopped: boolean;
  saidUseForce: boolean;
};

const AIM_Z = 0.42;

const RUN_SECONDS = 40;
const PACE = 0.55;

function createGame(): Game {
  return {
    distance: 20000,
    shields: 3,
    playerX: 0,
    targetX: 0,
    roll: 0,
    obstacles: [],
    bolts: [],
    particles: [],
    spawnIn: 1.1,
    invuln: 0,
    hits: 0,
    startedAt: performance.now(),
    lockBeep: 0,
    torpedo: 0,
    flash: 0,
    muzzle: 0,
    lastShot: 0,
    reticleKick: 0,
    hitFlash: 0,
    detonation: 0,
    saidGunsStopped: false,
    saidUseForce: false,
  };
}

function targetingLabel(distance: number, torpedo: number) {
  if (torpedo > 0) return 'TORPEDOES AWAY';
  if (distance <= 2500) return 'TARGET LOCKED';
  if (distance <= 6000) return 'ALMOST THERE';
  return 'STAY ON TARGET';
}

export function TrenchRun({ children, identityHidden = false }: { children: ReactNode; identityHidden?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const blobUrlRef = useRef<string | null>(null);
  const gameRef = useRef<Game>(createGame());
  const modeRef = useRef<Mode>('ambient');
  const hiddenRef = useRef(identityHidden);
  const syncLoopRef = useRef<(() => void) | null>(null);
  const flightBlendAt = useRef(0);
  const keysRef = useRef({ left: false, right: false });
  const [mode, setMode] = useState<Mode>('ambient');
  const [hud, setHud] = useState({ distance: 20000, shields: 3, label: 'STAY ON TARGET', hits: 0, time: 0 });
  const [soundOn, setSoundOn] = useState(true);
  const [tapForSound, setTapForSound] = useState(false);
  const [videoSrc, setVideoSrc] = useState('/video/trench-victory.mp4');
  const [hasStartedPlaying, setHasStartedPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const scrollLockY = useRef<number | null>(null);
  const failTimerRef = useRef<number | null>(null);
  const sessionReleaseRef = useRef<number | null>(null);

  const clearFailureTimers = () => {
    if (failTimerRef.current !== null) {
      window.clearTimeout(failTimerRef.current);
      failTimerRef.current = null;
    }
    if (sessionReleaseRef.current !== null) {
      window.clearTimeout(sessionReleaseRef.current);
      sessionReleaseRef.current = null;
    }
  };

  const unlockPageScroll = () => {
    if (scrollLockY.current === null) return;
    const savedScrollY = scrollLockY.current;
    scrollLockY.current = null;
    document.documentElement.classList.remove('trench-locked');
    document.body.classList.remove('trench-locked');
    document.documentElement.style.overflow = '';
    document.documentElement.style.overscrollBehavior = '';
    document.body.style.overflow = '';
    document.body.style.overscrollBehavior = '';
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    window.scrollTo({ top: savedScrollY, left: 0, behavior: 'instant' });
  };

  useEffect(() => {
    modeRef.current = mode;
    if (mode !== 'playing' && mode !== 'lost') {
      clearFailureTimers();
      setGameAudioSessionActive(false);
    }
    syncLoopRef.current?.();
  }, [mode]);

  useEffect(() => {
    hiddenRef.current = identityHidden;
    syncLoopRef.current?.();
  }, [identityHidden]);

  useEffect(() => {
    const locked = mode === 'playing' || mode === 'won' || mode === 'lost';
    document.documentElement.classList.toggle('trench-locked', locked);
    document.body.classList.toggle('trench-locked', locked);
    if (locked) {
      window.getSelection()?.removeAllRanges();
      if (scrollLockY.current === null) {
        scrollLockY.current = window.scrollY;
        document.documentElement.style.overflow = 'hidden';
        document.documentElement.style.overscrollBehavior = 'none';
        document.body.style.overflow = 'hidden';
        document.body.style.overscrollBehavior = 'none';
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollLockY.current}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.style.width = '100%';
      }
      return;
    }
    unlockPageScroll();
  }, [mode]);

  useEffect(
    () => () => {
      setGameAudioSessionActive(false);
      unlockPageScroll();
    },
    [],
  );

  useEffect(() => {
    const sync = () => setSoundOn(hydrateSoundPreference());
    sync();
    window.addEventListener('lws-sound', sync);
    return () => window.removeEventListener('lws-sound', sync);
  }, []);

  const preloadVictoryVideo = () => {
    if (blobUrlRef.current) return;
    void fetch('/video/trench-victory.mp4')
      .then((response) => {
        if (!response.ok) throw new Error('victory video fetch failed');
        return response.blob();
      })
      .then((blob) => {
        if (blobUrlRef.current) return;
        const url = URL.createObjectURL(blob);
        blobUrlRef.current = url;
        if (modeRef.current !== 'won') setVideoSrc(url);
      })
      .catch(() => undefined);
  };

  const videoPrimedRef = useRef(false);

  const primeVictoryVideo = () => {
    preloadVictoryVideo();
    if (videoPrimedRef.current) return;
    const video = videoRef.current;
    if (!video) return;
    videoPrimedRef.current = true;
    video.muted = true;
    video.playsInline = true;
    const attempt = video.play();
    if (!attempt) return;
    void attempt
      .then(() => {
        video.pause();
        video.currentTime = 0;
      })
      .catch(() => {
        videoPrimedRef.current = false;
      });
  };

  const playVictoryVideo = (withSound: boolean) => {
    const video = videoRef.current;
    if (!video) return;
    setHasEnded(false);
    video.muted = !withSound;
    video.currentTime = 0;
    const attempt = video.play();
    if (!attempt) return;
    void attempt
      .then(() => {
        setHasStartedPlaying(true);
        setTapForSound(false);
      })
      .catch(() => {
        video.muted = true;
        setTapForSound(withSound);
        void video
          .play()
          .then(() => setHasStartedPlaying(true))
          .catch(() => undefined);
      });
  };

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (mode !== 'won') {
      const video = videoRef.current;
      if (video) {
        video.pause();
        video.currentTime = 0;
      }
      setTapForSound(false);
      setHasStartedPlaying(false);
      setHasEnded(false);
      return;
    }
    playVictoryVideo(isSoundEnabled());
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let pointerX = 0;
    let pointerY = 0;
    let scrollY = 0;
    let surgeUntil = 0;
    let running = true;
    const onSurge = () => {
      if (!reduceMotion) surgeUntil = performance.now() + 420;
    };
    window.addEventListener('lws-stage-surge', onSurge);
    const stars = Array.from({ length: 80 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.2 + Math.random() * 0.8,
    }));

    let canvasPixelW = 0;
    let canvasPixelH = 0;
    let lastDpr = 0;

    type Palette = {
      light: boolean;
      canvas: string;
      ink: string;
      cyan: string;
      magenta: string;
      amber: string;
      grid: string;
    };

    const readPalette = (): Palette => {
      const styles = getComputedStyle(document.documentElement);
      const light = document.documentElement.dataset.theme === 'light';
      return {
        light,
        canvas: styles.getPropertyValue('--surface-canvas').trim() || '#090616',
        ink: styles.getPropertyValue('--ink').trim() || '#f7f1ff',
        cyan: styles.getPropertyValue('--accent-cyan').trim() || '#5ce1ff',
        magenta: styles.getPropertyValue('--accent-magenta').trim() || '#ff4fb8',
        amber: styles.getPropertyValue('--accent-amber').trim() || '#ffc56b',
        grid: light ? '#1d4f5c' : '#7ee7ff',
      };
    };

    let palette = readPalette();

    const withAlpha = (hex: string, alpha: number) => {
      const raw = hex.replace('#', '');
      const full = raw.length === 3 ? raw.split('').map((part) => part + part).join('') : raw;
      const value = Number.parseInt(full.slice(0, 6), 16);
      if (Number.isNaN(value)) return hex;
      return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
    };

    const mixHex = (a: string, b: string, t: number) => {
      const parse = (hex: string) => {
        const raw = hex.replace('#', '');
        const value = Number.parseInt(raw.slice(0, 6), 16);
        return [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const;
      };
      const left = parse(a);
      const right = parse(b);
      const channel = (index: number) => Math.round(left[index] + (right[index] - left[index]) * t);
      return `rgb(${channel(0)}, ${channel(1)}, ${channel(2)})`;
    };

    type PaintCache = {
      key: string;
      sky: CanvasGradient;
      floor: CanvasGradient;
      sunGrad: CanvasGradient;
      rim: CanvasGradient;
      hairline: CanvasGradient;
      rails: CanvasGradient[];
      rowColor: string;
      cols: number;
    };

    let paintCache: PaintCache | null = null;

    const getPaintCache = (horizon: number, light: boolean): PaintCache => {
      const hKey = Math.round(horizon);
      const key = `${width}x${height}:${hKey}:${light ? 'L' : 'D'}`;
      if (paintCache && paintCache.key === key) return paintCache;

      const sky = ctx.createLinearGradient(0, 0, 0, Math.max(1, horizon));
      if (light) {
        sky.addColorStop(0, '#f7f4ee');
        sky.addColorStop(0.62, '#f6efe9');
        sky.addColorStop(1, '#f3e4ec');
      } else {
        sky.addColorStop(0, '#090616');
        sky.addColorStop(0.58, '#140a29');
        sky.addColorStop(1, '#240d40');
      }

      const floor = ctx.createLinearGradient(0, horizon, 0, height);
      if (light) {
        floor.addColorStop(0, '#f0e2ea');
        floor.addColorStop(1, '#f6eef2');
      } else {
        floor.addColorStop(0, '#1a0a32');
        floor.addColorStop(1, '#0c0618');
      }

      const sunR = Math.max(28, Math.min(width * 0.086, height * 0.086, 76));
      const sunCy = horizon - sunR * 0.04;
      const sunGrad = ctx.createLinearGradient(0, sunCy - sunR, 0, horizon);
      sunGrad.addColorStop(0, light ? '#e08a58' : '#ff8a4c');
      sunGrad.addColorStop(1, light ? '#8d3a70' : '#ff2e93');

      const rim = ctx.createLinearGradient(0, horizon - 12, 0, horizon + 12);
      rim.addColorStop(0, withAlpha(light ? '#9b1468' : '#ff4fb8', 0));
      rim.addColorStop(0.5, withAlpha(light ? '#9b1468' : '#ff4fb8', light ? 0.16 : 0.28));
      rim.addColorStop(1, withAlpha(light ? '#0e7490' : '#5ce1ff', 0));

      const hairline = ctx.createLinearGradient(0, 0, width, 0);
      hairline.addColorStop(0, light ? '#9b1468' : '#ff4fb8');
      hairline.addColorStop(0.5, light ? '#0e7490' : '#5ce1ff');
      hairline.addColorStop(1, light ? '#9b1468' : '#ff4fb8');

      const cols = Math.max(12, Math.round(width / 64));
      const rails: CanvasGradient[] = [];
      for (let i = 0; i <= cols; i += 1) {
        const t = i / cols;
        const edge = Math.abs(t - 0.5) * 2;
        const color = mixHex(light ? '#0e7490' : '#5ce1ff', light ? '#9b1468' : '#ff4fb8', edge);
        const rail = ctx.createLinearGradient(0, horizon, 0, height);
        rail.addColorStop(0, color.replace('rgb', 'rgba').replace(')', ', 0)'));
        rail.addColorStop(0.16, color.replace('rgb', 'rgba').replace(')', light ? ', 0.62)' : ', 0.45)'));
        rail.addColorStop(1, color.replace('rgb', 'rgba').replace(')', light ? ', 0.98)' : ', 0.94)'));
        rails.push(rail);
      }

      const rowColor = mixHex(light ? '#0e7490' : '#5ce1ff', light ? '#9b1468' : '#c44bff', 0.35);

      paintCache = { key, sky, floor, sunGrad, rim, hairline, rails, rowColor, cols };
      return paintCache;
    };

    let backdropCanvas: HTMLCanvasElement | null = null;
    let backdropKey = '';

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(1, Math.floor(rect.width * dpr));
      const nextH = Math.max(1, Math.floor(rect.height * dpr));
      if (nextW === canvasPixelW && nextH === canvasPixelH && dpr === lastDpr) return;
      width = rect.width;
      height = rect.height;
      canvasPixelW = nextW;
      canvasPixelH = nextH;
      lastDpr = dpr;
      canvas.width = nextW;
      canvas.height = nextH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintCache = null;
      backdropKey = '';
    };

    const drawStaticLandscape = (
      target: CanvasRenderingContext2D,
      cached: PaintCache,
      horizon: number,
      vanishX: number,
      light: boolean,
      alpha: number,
    ) => {
      target.fillStyle = cached.sky;
      target.fillRect(0, 0, width, height);

      target.fillStyle = cached.floor;
      target.fillRect(0, horizon, width, height - horizon);

      target.save();
      target.globalAlpha = alpha;
      const sunR = Math.max(28, Math.min(width * 0.086, height * 0.086, 76));
      const sunCy = horizon - sunR * 0.04;
      target.save();
      target.beginPath();
      target.rect(0, 0, width, horizon);
      target.clip();
      target.beginPath();
      target.arc(vanishX, sunCy, sunR, 0, Math.PI * 2);
      target.clip();
      target.fillStyle = cached.sunGrad;
      target.fillRect(vanishX - sunR, sunCy - sunR, sunR * 2, sunR * 2);
      target.fillStyle = light ? '#f3e4ec' : '#240d40';
      let gap = Math.max(2, sunR * 0.028);
      let band = Math.max(4, sunR * 0.11);
      for (let y = sunCy - sunR * 0.62; y < horizon; y += band + gap) {
        target.fillRect(vanishX - sunR - 1, y, sunR * 2 + 2, gap);
        gap += sunR * 0.012;
        band *= 0.96;
      }
      target.restore();

      const ridgeH = Math.min(height * 0.145, 108);
      const inner = Math.min(0.4, 0.5 - (sunR + 18) / Math.max(width, 1));
      const placeRidge = (points: Array<[number, number]>, from: number, to: number) =>
        points.map(([nx, peak]) => [from + nx * (to - from), peak] as [number, number]);
      const drawRidge = (points: Array<[number, number]>, fill: string, stroke: string) => {
        target.beginPath();
        target.moveTo(points[0][0] * width, horizon);
        for (const [nx, peak] of points) target.lineTo(nx * width, horizon - peak * ridgeH);
        target.lineTo(points[points.length - 1][0] * width, horizon);
        target.closePath();
        target.fillStyle = fill;
        target.fill();
        target.strokeStyle = stroke;
        target.lineWidth = 1.25;
        target.beginPath();
        target.moveTo(points[0][0] * width, horizon - points[0][1] * ridgeH);
        for (const [nx, peak] of points) target.lineTo(nx * width, horizon - peak * ridgeH);
        target.stroke();
        target.strokeStyle = light ? '#7a3d78' : '#5ce1ff';
        target.lineWidth = 1;
        target.globalAlpha = alpha * 0.85;
        for (let i = 1; i < points.length - 1; i += 2) {
          const [nx, peak] = points[i];
          target.beginPath();
          target.moveTo(nx * width, horizon - peak * ridgeH);
          target.lineTo(nx * width, horizon);
          target.stroke();
        }
        target.globalAlpha = alpha;
      };
      drawRidge(
        placeRidge(
          [
            [0, 0.18],
            [0.12, 0.52],
            [0.22, 0.26],
            [0.34, 0.78],
            [0.44, 0.38],
            [0.55, 0.96],
            [0.66, 0.46],
            [0.76, 0.7],
            [0.86, 0.3],
            [0.94, 0.16],
            [1, 0],
          ],
          0,
          inner,
        ),
        light ? '#e7d3de' : '#0c0618',
        light ? '#8a3d72' : '#ff4fb8',
      );
      drawRidge(
        placeRidge(
          [
            [0, 0],
            [0.06, 0.16],
            [0.14, 0.32],
            [0.24, 0.68],
            [0.34, 0.44],
            [0.45, 0.94],
            [0.56, 0.4],
            [0.66, 0.76],
            [0.78, 0.28],
            [0.88, 0.5],
            [1, 0.2],
          ],
          1 - inner,
          1,
        ),
        light ? '#e3d0dc' : '#0b0616',
        light ? '#6e3a78' : '#7af0ff',
      );

      const cols = cached.cols;
      target.lineWidth = 1;
      for (let i = 0; i <= cols; i += 1) {
        const t = i / cols;
        target.strokeStyle = cached.rails[i];
        target.beginPath();
        target.moveTo(t * width, height + 1);
        target.lineTo(vanishX, horizon);
        target.stroke();
      }
      target.restore();

      target.fillStyle = cached.rim;
      target.fillRect(0, horizon - 12, width, 24);
      target.strokeStyle = cached.hairline;
      target.lineWidth = 1;
      target.beginPath();
      target.moveTo(0, Math.round(horizon) + 0.5);
      target.lineTo(width, Math.round(horizon) + 0.5);
      target.stroke();
    };

    const ensureBackdrop = (cached: PaintCache, horizon: number, vanishX: number, light: boolean) => {
      const vxKey = Math.round(vanishX * 2) / 2;
      const key = `${canvasPixelW}x${canvasPixelH}:${Math.round(horizon)}:${vxKey}:${light ? 'L' : 'D'}`;
      if (backdropCanvas && backdropKey === key) return backdropCanvas;
      if (!backdropCanvas) backdropCanvas = document.createElement('canvas');
      if (backdropCanvas.width !== canvasPixelW || backdropCanvas.height !== canvasPixelH) {
        backdropCanvas.width = canvasPixelW;
        backdropCanvas.height = canvasPixelH;
      }
      const bctx = backdropCanvas.getContext('2d');
      if (!bctx) return null;
      bctx.setTransform(lastDpr || 1, 0, 0, lastDpr || 1, 0, 0);
      drawStaticLandscape(bctx, cached, horizon, vanishX, light, 1);
      backdropKey = key;
      return backdropCanvas;
    };

    let sceneHorizon = 0;
    let sceneBlend = 0;

    const flightAmount = (time: number) => {
      const mode = modeRef.current;
      const inFlight = mode === 'playing' || mode === 'won' || mode === 'lost';
      if (!inFlight) return 0;
      if (reduceMotion || flightBlendAt.current === 0) return 1;
      return Math.min(1, Math.max(0, (time - flightBlendAt.current) / 460));
    };

    const project = (x: number, z: number, roll: number) => {
      const depth = Math.max(0.08, z);
      const scale = 0.11 / depth;
      const horizon = sceneHorizon || height * (sceneBlend > 0.5 ? 0.42 : 0.58);
      const px = width * 0.5 + (x + roll * 0.12) * scale * width * 0.92 + pointerX * (sceneBlend < 0.5 ? 10 : 0);
      const py = horizon + (height - horizon) * scale * 0.98 + pointerY * 4;
      return { x: px, y: py, scale: 1 / depth };
    };

    const shipVisualZ = () => {
      if (height <= 0) return 0.145;
      const horizon = height * 0.42;
      const span = Math.max(1, height - horizon);
      const shipFloor = width < 720 ? height - 116 : height - 108;
      const targetY = Math.min(shipFloor, horizon + span * (0.11 / 0.12) * 0.98);
      const scaleAtShip = Math.max(0.2, (targetY - horizon) / (span * 0.98));
      return 0.11 / scaleAtShip;
    };

    const burst = (x: number, y: number, color: string) => {
      const game = gameRef.current;
      for (let i = 0; i < 18; i += 1) {
        const angle = (Math.PI * 2 * i) / 18;
        game.particles.push({
          x,
          y,
          vx: Math.cos(angle) * (40 + Math.random() * 90),
          vy: Math.sin(angle) * (40 + Math.random() * 90),
          life: 0.55,
          color,
        });
      }
    };

    const drawWorld = (time: number, dt: number) => {
      if (width <= 0 || height <= 0) return;
      const playing = modeRef.current === 'playing';
      const game = gameRef.current;
      const { light } = palette;
      const blend = flightAmount(time);
      sceneBlend = blend;
      const landscapeHorizon = height * 0.58;
      const flightHorizon = height * 0.42;
      const horizon = landscapeHorizon + (flightHorizon - landscapeHorizon) * blend + pointerY * 2;
      sceneHorizon = horizon;

      if (!reduceMotion) {
        pointerX += ((playing ? game.playerX : pointerX) - pointerX) * 0.04;
      }

      const cached = getPaintCache(horizon, light);
      const vanishX = width * 0.5 + pointerX * (blend > 0.5 ? 0 : 8);
      const roll = playing ? game.roll : pointerX * 0.08;
      const surge = !reduceMotion && time < surgeUntil ? 4.5 : 1;
      const scrollRate = (playing ? 0.00055 * PACE : 0.00016) * surge;
      const scroll = reduceMotion ? 0 : (time * scrollRate) % 1;

      if (blend === 0) {
        const backdrop = ensureBackdrop(cached, horizon, vanishX, light);
        if (backdrop) {
          ctx.drawImage(backdrop, 0, 0, width, height);
        } else {
          drawStaticLandscape(ctx, cached, horizon, vanishX, light, 1);
        }

        if (!light) {
          ctx.fillStyle = '#f4ecff';
          for (const star of stars) {
            const drift = reduceMotion ? 0 : (time * 0.00004 * star.z * surge) % 1;
            const x = ((star.x + drift + pointerX * 0.008) % 1) * width;
            const y = star.y * horizon * 0.7;
            ctx.globalAlpha = 0.28 + star.z * 0.55;
            ctx.fillRect(x, y, star.z > 0.72 ? 1.6 : 1, star.z > 0.72 ? 1.6 : 1);
          }
          ctx.globalAlpha = 1;
        }

        const rows = 15;
        ctx.strokeStyle = cached.rowColor;
        ctx.lineWidth = 1;
        for (let i = 0; i < rows; i += 1) {
          const p = ((i + scroll) % rows) / rows;
          const depth = Math.pow(p, 1.55);
          const y = horizon + (height - horizon) * depth;
          ctx.globalAlpha = light ? 0.28 + depth * 0.7 : 0.12 + depth * 0.78;
          ctx.beginPath();
          ctx.moveTo(0, Math.round(y) + 0.5);
          ctx.lineTo(width, Math.round(y) + 0.5);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        return;
      }

      if (blend < 1) {
        drawStaticLandscape(ctx, cached, horizon, vanishX, light, 1 - blend);
        const rows = 15;
        ctx.strokeStyle = cached.rowColor;
        ctx.lineWidth = 1;
        for (let i = 0; i < rows; i += 1) {
          const p = ((i + scroll) % rows) / rows;
          const depth = Math.pow(p, 1.55);
          const y = horizon + (height - horizon) * depth;
          ctx.globalAlpha = (1 - blend) * (light ? 0.28 + depth * 0.7 : 0.12 + depth * 0.78);
          ctx.beginPath();
          ctx.moveTo(0, Math.round(y) + 0.5);
          ctx.lineTo(width, Math.round(y) + 0.5);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = cached.sky;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = cached.floor;
        ctx.fillRect(0, horizon, width, height - horizon);
        if (!light) {
          ctx.fillStyle = '#f4ecff';
          for (const star of stars) {
            const drift = reduceMotion ? 0 : (time * 0.00004 * star.z * surge) % 1;
            const x = ((star.x + drift + pointerX * 0.008) % 1) * width;
            const y = star.y * horizon * 0.7;
            ctx.globalAlpha = 0.28 + star.z * 0.55;
            ctx.fillRect(x, y, star.z > 0.72 ? 1.6 : 1, star.z > 0.72 ? 1.6 : 1);
          }
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = cached.rim;
        ctx.fillRect(0, horizon - 12, width, 24);
        ctx.strokeStyle = cached.hairline;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, Math.round(horizon) + 0.5);
        ctx.lineTo(width, Math.round(horizon) + 0.5);
        ctx.stroke();
      }

      if (blend > 0) {
        ctx.save();
        ctx.globalAlpha = blend;
        const wall = 1.05;
        const wallTop = 0.42;
        const nearZ = 0.1;
        const nearLeft = project(-wall, nearZ, roll);
        const nearRight = project(wall, nearZ, roll);
        const topLeft = { x: nearLeft.x, y: nearLeft.y - wallTop * (height - horizon) };
        const topRight = { x: nearRight.x, y: nearRight.y - wallTop * (height - horizon) };
        const farTopY = horizon - (horizon - Math.min(topLeft.y, topRight.y)) * 0.08;
        ctx.strokeStyle = light ? '#9b1468' : '#ff4fb8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(topLeft.x, topLeft.y);
        ctx.lineTo(vanishX, farTopY);
        ctx.moveTo(topRight.x, topRight.y);
        ctx.lineTo(vanishX, farTopY);
        ctx.moveTo(nearLeft.x, nearLeft.y);
        ctx.lineTo(topLeft.x, topLeft.y);
        ctx.moveTo(nearRight.x, nearRight.y);
        ctx.lineTo(topRight.x, topRight.y);
        ctx.stroke();
        ctx.strokeStyle = palette.grid;
        ctx.beginPath();
        ctx.moveTo(nearLeft.x, nearLeft.y);
        ctx.lineTo(vanishX, horizon);
        ctx.moveTo(nearRight.x, nearRight.y);
        ctx.lineTo(vanishX, horizon);
        ctx.stroke();
        for (const lane of [-0.52, 0, 0.52]) {
          const near = project(lane, nearZ, roll);
          ctx.beginPath();
          ctx.moveTo(near.x, near.y);
          ctx.lineTo(vanishX, horizon);
          ctx.stroke();
        }
        for (let i = 0; i < 14; i += 1) {
          const z = 0.12 + (((i / 14) + scroll) % 1) * 0.86;
          const left = project(-wall, z, roll);
          const right = project(wall, z, roll);
          const rise = wallTop * (height - horizon) * (left.scale / nearLeft.scale);
          ctx.globalAlpha = blend * (0.28 + (1 - z) * 0.62);
          ctx.beginPath();
          ctx.moveTo(left.x, left.y);
          ctx.lineTo(right.x, right.y);
          ctx.moveTo(left.x, left.y);
          ctx.lineTo(left.x, left.y - rise);
          ctx.moveTo(right.x, right.y);
          ctx.lineTo(right.x, right.y - rise);
          ctx.stroke();
        }
        if (playing) {
          const tighten = Math.min(1, Math.max(0, 1 - game.distance / 20000));
          const guide = 0.78 - tighten * 0.22;
          ctx.strokeStyle = game.distance <= 2500 ? palette.amber : palette.magenta;
          ctx.globalAlpha = blend * (0.55 + tighten * 0.3);
          ctx.lineWidth = 1;
          for (const side of [-guide, guide]) {
            const near = project(side, nearZ, roll);
            ctx.beginPath();
            ctx.moveTo(near.x, Math.min(height, near.y));
            ctx.lineTo(vanishX + (near.x - vanishX) * 0.08, horizon);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      if (!playing) return;

      const hitZ = shipVisualZ();

      for (const obstacle of game.obstacles) {
        if (obstacle.hit || obstacle.z < hitZ - 0.042) continue;
        const point = project(obstacle.lane, obstacle.z, roll);
        const size = 20 * point.scale;
        const passAlpha = obstacle.z < hitZ - 0.012 ? Math.max(0, (obstacle.z - (hitZ - 0.042)) / 0.03) : 1;
        ctx.save();
        ctx.globalAlpha = passAlpha;
        if (obstacle.kind === 'turret') {
          ctx.strokeStyle = palette.amber;
          ctx.fillStyle = palette.amber;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(point.x, point.y - size * 1.15);
          ctx.lineTo(point.x + size * 0.85, point.y - size * 0.35);
          ctx.lineTo(point.x, point.y + size * 0.45);
          ctx.lineTo(point.x - size * 0.85, point.y - size * 0.35);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(point.x - size * 0.45, point.y - size * 0.35);
          ctx.lineTo(point.x + size * 0.45, point.y - size * 0.35);
          ctx.moveTo(point.x, point.y - size * 0.85);
          ctx.lineTo(point.x, point.y + size * 0.15);
          ctx.stroke();
        } else {
          ctx.strokeStyle = palette.magenta;
          ctx.fillStyle = palette.magenta;
          ctx.lineWidth = 2;
          const left = point.x - size * 1.15;
          const top = point.y - size * 1.35;
          const gateW = size * 2.3;
          const gateH = size * 1.7;
          ctx.strokeRect(left, top, gateW, gateH);
          ctx.save();
          ctx.beginPath();
          ctx.rect(left, top, gateW, gateH);
          ctx.clip();
          ctx.globalAlpha = passAlpha * 0.55;
          for (let hatch = -gateH; hatch < gateW; hatch += 7) {
            ctx.beginPath();
            ctx.moveTo(left + hatch, top);
            ctx.lineTo(left + hatch + gateH, top + gateH);
            ctx.stroke();
          }
          ctx.restore();
          ctx.beginPath();
          ctx.moveTo(point.x - size * 0.35, point.y - size * 0.15);
          ctx.lineTo(point.x, point.y - size * 0.55);
          ctx.lineTo(point.x + size * 0.35, point.y - size * 0.15);
          ctx.stroke();
        }
        ctx.restore();
      }

      for (const bolt of game.bolts) {
        const head = project(bolt.x, bolt.z, roll);
        const tail = project(bolt.x, Math.max(0.08, bolt.z - 0.08), roll);
        ctx.save();
        ctx.globalAlpha = Math.max(0, bolt.fade);
        ctx.shadowColor = '#ff3b6b';
        ctx.shadowBlur = 18;
        ctx.strokeStyle = '#ff3b6b';
        ctx.lineWidth = Math.max(3, 7 * head.scale * 0.18);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(head.x, head.y);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fff7fb';
        ctx.lineWidth = Math.max(1.5, 2.4 * head.scale * 0.16);
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(head.x, head.y);
        ctx.stroke();
        ctx.restore();
      }

      if (game.distance <= 2500) {
        const closeness = 1 - Math.min(1, Math.max(0, game.distance) / 2500);
        const port = project(0, Math.max(0.1, game.distance / 2500), roll);
        const radius = 16 + closeness * 34;
        const pulse = reduceMotion ? 0 : Math.sin(time / 180) * 3;
        ctx.strokeStyle = palette.amber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(port.x, port.y - 24, radius + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(port.x, port.y - 24, Math.max(6, radius * 0.42), 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = palette.amber;
        ctx.beginPath();
        ctx.arc(port.x, port.y - 24, 3.5, 0, Math.PI * 2);
        ctx.fill();
        const bracket = radius + 18 + pulse;
        ctx.strokeStyle = palette.cyan;
        const corners: Array<[number, number, number, number]> = [
          [-1, -1, 1, 1],
          [1, -1, -1, 1],
          [-1, 1, 1, -1],
          [1, 1, -1, -1],
        ];
        for (const [sx, sy, dx, dy] of corners) {
          const cx = port.x + sx * bracket;
          const cy = port.y - 24 + sy * bracket;
          ctx.beginPath();
          ctx.moveTo(cx, cy + dy * 12);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx + dx * 12, cy);
          ctx.stroke();
        }
      }

      if (game.torpedo > 0) {
        const t = 1 - game.torpedo;
        const left = project(-0.16 + t * 0.16, 0.18 + t * 0.62, roll);
        const right = project(0.16 - t * 0.16, 0.18 + t * 0.62, roll);
        ctx.save();
        ctx.shadowColor = palette.amber;
        ctx.shadowBlur = 18;
        ctx.fillStyle = palette.amber;
        ctx.beginPath();
        ctx.arc(left.x, left.y - 18, 6, 0, Math.PI * 2);
        ctx.arc(right.x, right.y - 18, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff8e8';
        ctx.beginPath();
        ctx.arc(left.x, left.y - 18, 2.4, 0, Math.PI * 2);
        ctx.arc(right.x, right.y - 18, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const ship = project(game.playerX, hitZ, roll);
      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(game.roll * 0.35);
      ctx.strokeStyle = game.invuln > 0 && Math.floor(time / 80) % 2 === 0 ? palette.magenta : palette.cyan;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(14, 12);
      ctx.lineTo(0, 6);
      ctx.lineTo(-14, 12);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      if (game.muzzle > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, game.muzzle * 8);
        ctx.fillStyle = '#fff7fb';
        ctx.shadowColor = '#ff3b6b';
        ctx.shadowBlur = 22;
        for (const wing of [-22, -10, 10, 22]) {
          ctx.beginPath();
          ctx.arc(ship.x + wing, ship.y - 2, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      const lockedOn =
        game.distance <= 2500
          ? Math.abs(game.playerX) < 0.16
          : game.obstacles.some(
              (obstacle) =>
                !obstacle.hit &&
                obstacle.kind === 'turret' &&
                Math.abs(obstacle.lane - game.playerX) < 0.18 &&
                Math.abs(obstacle.z - AIM_Z) < 0.16,
            );
      const aim = project(game.playerX, AIM_Z, roll);
      const kick = game.reticleKick * 10;
      const arm = (lockedOn ? 11 : 16) + kick;
      ctx.save();
      ctx.strokeStyle = game.hitFlash > 0 ? '#fff7fb' : lockedOn ? '#ffc56b' : '#f4f0ff';
      ctx.lineWidth = lockedOn || game.hitFlash > 0 ? 2.4 : 1.6;
      ctx.shadowColor = lockedOn ? '#ffc56b' : '#5ce1ff';
      ctx.shadowBlur = lockedOn ? 12 : 6;
      ctx.beginPath();
      ctx.moveTo(aim.x - arm - 8, aim.y);
      ctx.lineTo(aim.x - 5, aim.y);
      ctx.moveTo(aim.x + 5, aim.y);
      ctx.lineTo(aim.x + arm + 8, aim.y);
      ctx.moveTo(aim.x, aim.y - arm - 8);
      ctx.lineTo(aim.x, aim.y - 5);
      ctx.moveTo(aim.x, aim.y + 5);
      ctx.lineTo(aim.x, aim.y + arm + 8);
      ctx.stroke();
      if (lockedOn) {
        ctx.strokeRect(aim.x - arm, aim.y - arm, arm * 2, arm * 2);
      }
      ctx.restore();

      for (const particle of game.particles) {
        ctx.globalAlpha = Math.max(0, particle.life * 2);
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (game.detonation > 0) {
        const progress = 1 - game.detonation / 0.85;
        const port = project(0, 0.22, roll);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 0.85 - progress);
        ctx.fillStyle = '#fff7fb';
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.strokeStyle = '#5ce1ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(port.x, port.y - 18, 18 + progress * Math.max(width, height) * 0.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ff7ad9';
        ctx.beginPath();
        ctx.arc(port.x, port.y - 18, 8 + progress * Math.max(width, height) * 0.32, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (game.flash > 0) {
        ctx.fillStyle = palette.amber;
        ctx.globalAlpha = game.flash * 0.35;
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1;
      }

      void dt;
    };

    const finish = (result: 'won' | 'lost') => {
      clearFailureTimers();
      stopAllTrenchAudio(0.12);
      modeRef.current = result;
      setMode(result);
      const game = gameRef.current;
      setHud({
        distance: Math.max(0, Math.round(game.distance)),
        shields: game.shields,
        label: result === 'won' ? 'TARGET DESTROYED' : 'SHIELDS DEPLETED',
        hits: game.hits,
        time: (performance.now() - game.startedAt) / 1000,
      });
      if (result === 'lost') {
        playSound('boom');
        failTimerRef.current = window.setTimeout(() => {
          failTimerRef.current = null;
          if (modeRef.current === 'lost') playSound('trenchFail');
        }, 380);
        sessionReleaseRef.current = window.setTimeout(() => {
          sessionReleaseRef.current = null;
          if (modeRef.current === 'lost') setGameAudioSessionActive(false);
        }, 2600);
      }
    };

    const update = (dt: number) => {
      if (modeRef.current !== 'playing') return;
      const game = gameRef.current;
      const keySteer = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
      if (keySteer) game.targetX = Math.max(-0.85, Math.min(0.85, game.targetX + keySteer * dt * 1.35));
      game.playerX += (game.targetX - game.playerX) * Math.min(1, dt * 7);
      game.roll += ((game.targetX - game.playerX) * 1.4 - game.roll) * Math.min(1, dt * 6);

      const speed = game.distance < 2500 ? 1.08 : 1;
      if (game.torpedo <= 0) {
        game.distance -= (20000 / RUN_SECONDS) * speed * dt;
      }
      game.invuln = Math.max(0, game.invuln - dt);
      game.flash = Math.max(0, game.flash - dt);
      game.muzzle = Math.max(0, game.muzzle - dt);
      game.reticleKick = Math.max(0, game.reticleKick - dt);
      game.hitFlash = Math.max(0, game.hitFlash - dt);
      game.spawnIn -= dt;

      if (game.distance > 2500 && game.spawnIn <= 0) {
        const kinds: Obstacle['kind'][] = ['barrier', 'strut', 'turret'];
        const lane = [-0.62, 0, 0.62][Math.floor(Math.random() * 3)];
        game.obstacles.push({ z: 1, lane, kind: kinds[Math.floor(Math.random() * kinds.length)], hit: false });
        game.spawnIn = 1.15 + Math.random() * 0.55;
      }

      const hitZ = shipVisualZ();
      const approach = (game.distance < 2500 ? 0.55 : 0.42) * PACE;
      for (const obstacle of game.obstacles) obstacle.z -= dt * approach;
      game.obstacles = game.obstacles.filter((obstacle) => obstacle.z > Math.max(0.05, hitZ - 0.048));

      for (const bolt of game.bolts) {
        bolt.z += dt * 1.25;
        const travel = Math.min(1, Math.max(0, (bolt.z - hitZ) / (AIM_Z - hitZ)));
        bolt.x = bolt.startX + (bolt.aimX - bolt.startX) * travel;
        if (bolt.z > AIM_Z) bolt.fade -= dt * 1.15;
      }
      game.bolts = game.bolts.filter((bolt) => bolt.fade > 0 && bolt.z < 1.05);
      for (const bolt of game.bolts) {
        for (const obstacle of game.obstacles) {
          if (!obstacle.hit && obstacle.kind === 'turret' && Math.abs(obstacle.z - bolt.z) < 0.07 && Math.abs(obstacle.lane - bolt.x) < 0.22) {
            obstacle.hit = true;
            bolt.fade = 0;
            game.hits += 1;
            game.hitFlash = 0.18;
            const point = project(obstacle.lane, obstacle.z, game.roll);
            burst(point.x, point.y, '#ffc56b');
            burst(point.x, point.y, '#fff7fb');
            playSound('boom');
          }
        }
      }

      if (game.invuln <= 0 && game.torpedo <= 0) {
        for (const obstacle of game.obstacles) {
          if (
            !obstacle.hit &&
            obstacle.z <= hitZ + 0.028 &&
            obstacle.z >= hitZ - 0.014 &&
            Math.abs(obstacle.lane - game.playerX) < 0.2
          ) {
            obstacle.hit = true;
            game.shields -= 1;
            game.invuln = 1.25;
            game.flash = 0.35;
            if (game.shields <= 0) {
              finish('lost');
              return;
            }
            playSound('hit');
            if (game.shields === 1) playSound('r2Hit');
          }
        }
      }

      if (game.distance <= 6500 && !game.saidGunsStopped && game.torpedo <= 0) {
        game.saidGunsStopped = true;
        playSound('gunsStopped');
      }

      if (game.distance <= 4400 && !game.saidUseForce && game.torpedo <= 0) {
        game.saidUseForce = true;
        playSound('useForce');
      }

      if (game.distance <= 2500 && game.torpedo <= 0) {
        game.lockBeep -= dt;
        if (game.lockBeep <= 0) {
          playSound('lock');
          game.lockBeep = game.distance < 1200 ? 0.65 : 0.95;
        }
      }

      if (game.torpedo > 0) {
        game.torpedo -= dt * 0.7;
        if (game.torpedo <= 0) {
          game.flash = 0.9;
          game.detonation = 0.85;
          const port = project(0, 0.2, game.roll);
          burst(port.x, port.y - 20, '#5ce1ff');
          burst(port.x, port.y - 20, '#fff7fb');
          burst(port.x, port.y - 20, '#ff7ad9');
          playSound('detonate');
        }
      } else if (game.distance <= 0) {
        game.distance = 0;
      }

      if (game.detonation > 0) {
        game.detonation -= dt;
        if (game.detonation <= 0) {
          game.detonation = 0;
          finish('won');
          return;
        }
      }

      for (const particle of game.particles) {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.life -= dt;
      }
      game.particles = game.particles.filter((particle) => particle.life > 0);

      setHud({
        distance: Math.max(0, Math.round(game.distance)),
        shields: game.shields,
        label: targetingLabel(game.distance, game.torpedo),
        hits: game.hits,
        time: (performance.now() - game.startedAt) / 1000,
      });
    };

    const shouldAnimate = () => {
      if (!running) return false;
      if (modeRef.current === 'playing') return true;
      if (reduceMotion) return false;
      return modeRef.current === 'ambient' && !hiddenRef.current;
    };

    const loop = (time: number) => {
      frame = 0;
      if (!running) return;
      const dt = Math.min(0.033, (time - last) / 1000);
      last = time;
      update(dt);
      drawWorld(time, dt);
      if (shouldAnimate()) frame = requestAnimationFrame(loop);
    };

    const syncLoop = () => {
      if (shouldAnimate()) {
        if (!frame) {
          last = performance.now();
          frame = requestAnimationFrame(loop);
        }
      } else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    syncLoopRef.current = syncLoop;

    const fire = () => {
      if (modeRef.current !== 'playing') return;
      unlockAudio();
      preloadVictoryVideo();
      const game = gameRef.current;
      const now = performance.now();
      if (now - game.lastShot < 150) return;
      if (game.torpedo > 0) return;
      game.lastShot = now;
      game.muzzle = 0.14;
      game.reticleKick = 0.16;
      if (game.distance <= 2500) {
        game.torpedo = 1;
        playSound('torpedo');
        return;
      }
      const spawnZ = shipVisualZ();
      for (const wing of [-1.15, -0.42, 0.42, 1.15]) {
        game.bolts.push({
          wing,
          z: spawnZ,
          x: game.playerX + wing * 0.18,
          startX: game.playerX + wing * 0.18,
          aimX: game.playerX,
          fade: 1,
        });
      }
      playSound('laser');
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && modeRef.current !== 'ambient') {
        clearFailureTimers();
        stopAllTrenchAudio(0.1);
        setGameAudioSessionActive(false);
        modeRef.current = 'ambient';
        setMode('ambient');
      }
      if (modeRef.current !== 'playing') return;
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') keysRef.current.left = true;
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') keysRef.current.right = true;
      if (event.key === ' ' || event.code === 'Space') {
        event.preventDefault();
        fire();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') keysRef.current.left = false;
      if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') keysRef.current.right = false;
    };
    const steerFromEvent = (clientX: number) => {
      if (width <= 0) return;
      if (modeRef.current !== 'playing') {
        pointerX = (clientX / width - 0.5) * 2;
        return;
      }
      gameRef.current.targetX = Math.max(-0.85, Math.min(0.85, (clientX / width - 0.5) * 1.8));
    };
    const onPointerMove = (event: PointerEvent) => {
      pointerY = 0;
      if (modeRef.current === 'playing' && event.buttons === 0 && event.pointerType === 'mouse') {
        steerFromEvent(event.clientX);
        return;
      }
      if (modeRef.current === 'playing' && event.pointerType !== 'mouse') {
        steerFromEvent(event.clientX);
        return;
      }
      steerFromEvent(event.clientX);
    };
    let tapStart: { x: number; y: number; time: number } | null = null;
    const onPointerDown = (event: PointerEvent) => {
      if (modeRef.current !== 'playing') return;
      unlockAudio();
      canvas.setPointerCapture(event.pointerId);
      tapStart = { x: event.clientX, y: event.clientY, time: performance.now() };
      steerFromEvent(event.clientX);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (modeRef.current !== 'playing' || !tapStart) return;
      const dx = event.clientX - tapStart.x;
      const dy = event.clientY - tapStart.y;
      const elapsed = performance.now() - tapStart.time;
      tapStart = null;
      if (Math.hypot(dx, dy) < 14 && elapsed < 300) fire();
    };
    const onPointerCancel = () => {
      tapStart = null;
    };
    const blockTouch = (event: TouchEvent) => {
      if (modeRef.current === 'ambient') return;
      unlockAudio();
      event.preventDefault();
      window.getSelection()?.removeAllRanges();
    };
    const onTouchEnd = () => {
      if (modeRef.current !== 'ambient') unlockAudio();
    };
    const onScroll = () => {
      scrollY = window.scrollY;
    };

    const onResize = () => {
      resize();
      if (!frame) drawWorld(performance.now(), 0);
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      paintCache = null;
      backdropKey = '';
      if (!frame) drawWorld(performance.now(), 0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-accent'],
    });

    resize();
    drawWorld(performance.now(), 0);
    syncLoop();
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('scroll', onScroll, { passive: true });
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('touchstart', blockTouch, { passive: false });
    canvas.addEventListener('touchmove', blockTouch, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd, { passive: true });

    const api = {
      start: () => {
        clearFailureTimers();
        gameRef.current = createGame();
        flightBlendAt.current = performance.now();
        modeRef.current = 'playing';
        setMode('playing');
        syncLoop();
      },
      win: () => {
        gameRef.current.detonation = 0.85;
        gameRef.current.flash = 0.9;
        playSound('detonate');
      },
      lose: () => {
        finish('lost');
      },
      fire,
      bolts: () => gameRef.current.bolts.length,
      torpedo: () => gameRef.current.torpedo,
      aimZ: () => AIM_Z,
    };
    (window as Window & { __trenchRun?: typeof api }).__trenchRun = api;

    return () => {
      running = false;
      clearFailureTimers();
      stopAllTrenchAudio(0.08);
      syncLoopRef.current = null;
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('scroll', onScroll);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('touchstart', blockTouch);
      canvas.removeEventListener('touchmove', blockTouch);
      canvas.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('lws-stage-surge', onSurge);
    };
  }, []);

  const openBriefing = () => {
    clearFailureTimers();
    preloadVictoryVideo();
    primeVictoryVideo();
    unlockAudio();
    void preloadTrenchSamples();
    modeRef.current = 'briefing';
    setMode('briefing');
    window.dispatchEvent(new Event('lws-trench-briefing'));
  };
  const startFlight = () => {
    clearFailureTimers();
    preloadVictoryVideo();
    primeVictoryVideo();
    setGameAudioSessionActive(true);
    unlockAudio();
    void preloadTrenchSamples();
    gameRef.current = createGame();
    flightBlendAt.current = performance.now();
    modeRef.current = 'playing';
    setMode('playing');
    setTrenchEngineActive(true);
    playSound('trenchLaunch');
  };
  const exit = () => {
    clearFailureTimers();
    stopAllTrenchAudio(0.1);
    setGameAudioSessionActive(false);
    modeRef.current = 'ambient';
    setMode('ambient');
    window.dispatchEvent(new Event('lws-trench-exit'));
  };
  const toggleSound = () => {
    const next = !isSoundEnabled();
    void setSoundEnabled(next);
  };
  const lastControlFire = useRef(0);
  const fireFromControl = () => {
    unlockAudio();
    const now = performance.now();
    if (now - lastControlFire.current < 280) return;
    lastControlFire.current = now;
    (window as Window & { __trenchRun?: { fire: () => void } }).__trenchRun?.fire();
  };
  const replayVictory = () => {
    unlockAudio();
    setHasEnded(false);
    setHasStartedPlaying(false);
    if (blobUrlRef.current) setVideoSrc(blobUrlRef.current);
    playVictoryVideo(isSoundEnabled());
    if (!isSoundEnabled()) void setSoundEnabled(true);
  };
  const exploreWork = () => {
    exit();
    window.dispatchEvent(new Event('lws-open-work'));
  };

  useEffect(() => {
    const launch = () => openBriefing();
    const closeBriefing = () => {
      if (modeRef.current === 'briefing') exit();
    };
    window.addEventListener('lws-launch-trench', launch);
    window.addEventListener('lws-close-trench', closeBriefing);
    return () => {
      window.removeEventListener('lws-launch-trench', launch);
      window.removeEventListener('lws-close-trench', closeBriefing);
    };
  }, []);

  useEffect(() => {
    if (mode !== 'briefing') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        exit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode]);

  const locked = mode === 'playing' && hud.distance <= 2500;
  const stageActive = mode === 'playing' || mode === 'won' || mode === 'lost';
  const showIdentity = mode === 'ambient' && !identityHidden;

  return (
    <div
      className={`trench-stage ${stageActive ? 'is-active' : ''}`.trim()}
      onContextMenu={(event) => {
        if (mode !== 'ambient') event.preventDefault();
      }}
    >
      <canvas
        ref={canvasRef}
        className="hero-canvas"
        aria-hidden={mode === 'ambient'}
        aria-label={mode === 'playing' ? 'Trench Run flight canvas' : undefined}
      />
      <div
        className={showIdentity ? 'hero-copy horizon-identity' : 'hero-copy horizon-identity is-hidden'}
        aria-hidden={!showIdentity}
      >
        {children}
      </div>

      {mode === 'briefing' ? (
        <div className="hud-panel is-open trench-briefing" role="dialog" aria-modal="true" aria-labelledby="briefing-title">
          <CraftFrame className="hud-panel-frame">
            <div className="hud-panel-surface">
            <div className="hud-panel-bar">
              <h2 id="briefing-title">How to fly the trench</h2>
              <button className="hud-close" type="button" onClick={exit}>
                Horizon
              </button>
            </div>
            <div className="hud-panel-body">
            <ul className="trench-legend">
              <li>
                <span className="legend-mark legend-steer" aria-hidden="true" />
                <span>
                  <strong>Steer</strong> Drag anywhere on screen, or move the mouse / use ← →.
                </span>
              </li>
              <li>
                <span className="legend-mark legend-barrier" aria-hidden="true" />
                <span>
                  <strong>Magenta barriers</strong> Dodge them.
                </span>
              </li>
              <li>
                <span className="legend-mark legend-target" aria-hidden="true" />
                <span>
                  <strong>Amber targets</strong> Tap the screen or FIRE / Space to blast them.
                </span>
              </li>
              <li>
                <span className="legend-mark legend-port" aria-hidden="true" />
                <span>
                  <strong>Exhaust port</strong> Under 2,500M, wait for TARGET LOCKED, then hit FIRE to win.
                </span>
              </li>
            </ul>
            <div className="trench-briefing-actions">
              <button className="btn btn-primary trench-start" type="button" onClick={startFlight}>
                Start Flight
              </button>
              <button className="btn trench-sound" type="button" aria-pressed={soundOn} onClick={toggleSound}>
                {soundOn ? 'Sound On' : 'Sound Off'}
              </button>
            </div>
            </div>
            </div>
          </CraftFrame>
        </div>
      ) : null}

      {mode === 'playing' ? (
        <div className="trench-hud">
          <div className="trench-hud-top">
            <p>DISTANCE TO TARGET {String(Math.max(0, hud.distance)).padStart(5, '0')}M</p>
            <p className="shield-row">
              SHIELDS
              {[0, 1, 2].map((pip) => (
                <span key={pip} className={pip < hud.shields ? 'shield-pip is-up' : 'shield-pip'} />
              ))}
            </p>
            <p>{hud.label}</p>
          </div>
          <p className={locked ? 'trench-hint is-locked' : 'trench-hint'}>
            {locked ? (
              'TARGET LOCKED — TAP FIRE!'
            ) : (
              <>
                <span className="trench-hint-line">Drag to steer · Tap to fire</span>
                <span className="trench-hint-sep" aria-hidden="true"> · </span>
                <span className="trench-hint-line">Dodge magenta · Shoot amber</span>
              </>
            )}
          </p>
          <div className="trench-hud-controls">
            <button type="button" className="btn" aria-pressed={soundOn} onClick={toggleSound}>
              {soundOn ? 'Sound On' : 'Sound Off'}
            </button>
            <button
              type="button"
              className={locked ? 'btn btn-primary trench-fire is-locked' : 'btn trench-fire'}
              onPointerDown={(event) => {
                event.stopPropagation();
                fireFromControl();
              }}
              onClick={() => fireFromControl()}
            >
              Fire
            </button>
            <button type="button" className="btn" onClick={exit}>
              Exit
            </button>
          </div>
        </div>
      ) : null}

        <div
        className={mode === 'won' ? 'trench-overlay victory-screen' : 'trench-overlay victory-screen is-priming'}
        role={mode === 'won' ? 'dialog' : undefined}
        aria-labelledby={mode === 'won' ? 'victory-title' : undefined}
        aria-hidden={mode !== 'won'}
      >
        <CraftFrame className="hud-panel-frame victory-frame">
          <div className="hud-panel-surface">
          <div className="hud-panel-bar">
            <h2 id="victory-title">ONE IN A MILLION</h2>
            <button className="hud-close" type="button" onClick={exit}>
              Horizon
            </button>
          </div>
          <div className="hud-panel-body victory-body">
          <p className="comms-pill">● COMMS LOCKED — MILLENNIUM FALCON</p>
          <p className="mono">INCOMING TRANSMISSION</p>
          <p className="victory-quote">Great shot, kid. That was one in a million.</p>
          <div className="comms-frame">
            <img
              className={!hasStartedPlaying && !hasEnded ? 'comms-still is-visible' : 'comms-still'}
              src="/images/trench-victory-poster.jpg"
              alt=""
            />
            <video
              ref={videoRef}
              className={hasEnded ? 'comms-video is-ended' : hasStartedPlaying ? 'comms-video is-playing' : 'comms-video'}
              src={videoSrc}
              poster="/images/trench-victory-poster.jpg"
              playsInline
              preload="auto"
              onPlaying={() => {
                if (modeRef.current === 'won') setHasStartedPlaying(true);
              }}
              onEnded={(event) => {
                event.currentTarget.pause();
                setHasEnded(true);
              }}
            />
            <img
              className={hasEnded ? 'comms-still comms-end is-visible' : 'comms-still comms-end'}
              src="/images/trench-victory-end.jpg"
              alt="Han Solo and Chewbacca on the Millennium Falcon comms"
            />
            <div className="comms-vignette" aria-hidden="true" />
            {tapForSound ? (
              <button
                className="tap-sound"
                type="button"
                onClick={() => {
                  const video = videoRef.current;
                  if (!video) return;
                  unlockAudio();
                  video.muted = false;
                  setTapForSound(false);
                  void video.play().catch(() => undefined);
                }}
              >
                Tap for Sound
              </button>
            ) : null}
          </div>
          <button className="btn comms-replay" type="button" onClick={replayVictory}>
            Replay
          </button>
          <dl className="victory-telemetry">
            <div>
              <dt>TARGETS</dt>
              <dd>{hud.hits}</dd>
            </div>
            <div>
              <dt>SHIELDS</dt>
              <dd>{hud.shields}</dd>
            </div>
            <div>
              <dt>RUN TIME</dt>
              <dd>{hud.time.toFixed(1)}s</dd>
            </div>
          </dl>
          <div className="victory-actions">
            <button className="btn btn-primary" type="button" onClick={startFlight}>
              Fly Again
            </button>
            <button className="btn" type="button" onClick={exploreWork}>
              Explore Work
            </button>
          </div>
          </div>
          </div>
        </CraftFrame>
        </div>

      {mode === 'lost' ? (
        <div className="trench-overlay" role="dialog" aria-labelledby="defeat-title">
          <CraftFrame className="hud-panel-frame defeat-frame">
            <div className="hud-panel-surface">
            <div className="hud-panel-bar">
              <h2 id="defeat-title">Try Again</h2>
              <button className="hud-close" type="button" onClick={exit}>
                Horizon
              </button>
            </div>
            <div className="hud-panel-body">
              <p className="mono">SHIELDS DEPLETED</p>
              <div className="hero-actions">
                <button className="btn btn-primary" type="button" onClick={startFlight}>
                  Play Again
                </button>
                <button className="btn" type="button" onClick={exit}>
                  Back to Portfolio
                </button>
              </div>
            </div>
            </div>
          </CraftFrame>
        </div>
      ) : null}
    </div>
  );
}
