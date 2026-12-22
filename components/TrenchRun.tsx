'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { site } from '@/lib/content';
import { hydrateSoundPreference, isSoundEnabled, playSound, setSoundEnabled } from '@src/lib/soundEngine';

type Mode = 'ambient' | 'playing' | 'won' | 'lost';

type Obstacle = {
  z: number;
  lane: number;
  kind: 'barrier' | 'strut' | 'turret';
  hit: boolean;
};

type Bolt = { x: number; z: number };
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
};

const RUN_SECONDS = 22;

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
    spawnIn: 0.4,
    invuln: 0,
    hits: 0,
    startedAt: performance.now(),
    lockBeep: 0,
    torpedo: 0,
    flash: 0,
  };
}

function targetingLabel(distance: number, torpedo: number) {
  if (torpedo > 0) return 'TORPEDOES AWAY';
  if (distance <= 2500) return 'LOCKED — FIRE PROTON TORPEDOES!';
  if (distance <= 6000) return 'ALMOST THERE';
  return 'STAY ON TARGET';
}

export function TrenchRun({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game>(createGame());
  const modeRef = useRef<Mode>('ambient');
  const keysRef = useRef({ left: false, right: false });
  const [mode, setMode] = useState<Mode>('ambient');
  const [hud, setHud] = useState({ distance: 20000, shields: 3, label: 'STAY ON TARGET', hits: 0, time: 0 });
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const sync = () => setSoundOn(hydrateSoundPreference());
    sync();
    window.addEventListener('lws-sound', sync);
    return () => window.removeEventListener('lws-sound', sync);
  }, []);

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
    let running = true;
    const stars = Array.from({ length: 80 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.2 + Math.random() * 0.8,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const colors = () => {
      const styles = getComputedStyle(document.documentElement);
      return {
        canvas: styles.getPropertyValue('--surface-canvas').trim() || '#0b0a14',
        ink: styles.getPropertyValue('--ink').trim() || '#f4f0ff',
        cyan: styles.getPropertyValue('--accent-cyan').trim() || '#5ce1ff',
        magenta: styles.getPropertyValue('--accent-magenta').trim() || '#ff7ad9',
        amber: styles.getPropertyValue('--accent-amber').trim() || '#ffc56b',
      };
    };

    const project = (x: number, z: number, roll: number) => {
      const depth = Math.max(0.04, z);
      const scale = 1 / depth;
      const horizon = height * (modeRef.current === 'ambient' ? 0.86 : 0.42);
      const px = width * 0.5 + (x + roll * 0.15) * scale * width * 0.18 + pointerX * (modeRef.current === 'ambient' ? 16 : 0);
      const py = horizon + (1 - depth) * (height - horizon) * 0.92 + pointerY * 4;
      return { x: px, y: py, scale };
    };

    const burst = (x: number, y: number, color: string) => {
      const game = gameRef.current;
      for (let i = 0; i < 16; i += 1) {
        const angle = (Math.PI * 2 * i) / 16;
        game.particles.push({
          x,
          y,
          vx: Math.cos(angle) * (40 + Math.random() * 80),
          vy: Math.sin(angle) * (40 + Math.random() * 80),
          life: 0.45,
          color,
        });
      }
    };

    const drawWorld = (time: number, dt: number) => {
      const palette = colors();
      const playing = modeRef.current === 'playing';
      const game = gameRef.current;
      ctx.fillStyle = palette.canvas;
      ctx.fillRect(0, 0, width, height);

      if (!reduceMotion) {
        pointerX += ((playing ? game.playerX : pointerX) - pointerX) * 0.04;
      }

      ctx.fillStyle = palette.ink;
      for (const star of stars) {
        const drift = reduceMotion ? 0 : (time * 0.00004 * star.z) % 1;
        const x = ((star.x + drift + pointerX * 0.01) % 1) * width;
        const y = star.y * height * 0.7;
        ctx.globalAlpha = 0.25 + star.z * 0.5;
        ctx.fillRect(x, y, star.z > 0.7 ? 2 : 1, star.z > 0.7 ? 2 : 1);
      }
      ctx.globalAlpha = 1;

      const roll = playing ? game.roll : pointerX * 0.08;
      const horizon = height * (modeRef.current === 'ambient' ? 0.86 : 0.42) + pointerY * 3 + Math.min(scrollY, 40) * 0.015;
      const glow = ctx.createLinearGradient(0, horizon - 70, 0, horizon + 30);
      glow.addColorStop(0, 'transparent');
      glow.addColorStop(0.5, palette.cyan);
      glow.addColorStop(0.75, palette.magenta);
      glow.addColorStop(1, palette.amber);
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = glow;
      ctx.fillRect(0, horizon - 80, width, 120);
      ctx.globalAlpha = 1;

      const scroll = reduceMotion ? 0 : (time * (playing ? 0.00055 : 0.00018)) % 1;
      ctx.strokeStyle = palette.cyan;
      ctx.lineWidth = 1;
      for (let i = 0; i < 16; i += 1) {
        const z = ((i / 16) + scroll) % 1;
        const left = project(-1.15, z, roll);
        const right = project(1.15, z, roll);
        const floorL = project(-1.15, z, roll);
        ctx.globalAlpha = 0.18 + (1 - z) * 0.45;
        ctx.beginPath();
        ctx.moveTo(left.x, left.y - 90 * left.scale);
        ctx.lineTo(left.x, left.y);
        ctx.lineTo(right.x, right.y);
        ctx.lineTo(right.x, right.y - 90 * right.scale);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(floorL.x, floorL.y);
        ctx.lineTo(right.x, right.y);
        ctx.stroke();
      }
      for (const lane of [-1.15, -0.38, 0.38, 1.15]) {
        ctx.beginPath();
        for (let step = 0; step <= 18; step += 1) {
          const point = project(lane, step / 18, roll);
          if (step === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (!playing) return;

      for (const obstacle of game.obstacles) {
        if (obstacle.hit) continue;
        const point = project(obstacle.lane, obstacle.z, roll);
        const size = 18 * point.scale;
        ctx.strokeStyle = obstacle.kind === 'turret' ? palette.magenta : palette.amber;
        ctx.lineWidth = 2;
        ctx.strokeRect(point.x - size, point.y - size * 1.4, size * 2, size * 1.6);
        if (obstacle.kind === 'strut') {
          const other = project(obstacle.lane > 0 ? -1.1 : 1.1, obstacle.z, roll);
          ctx.beginPath();
          ctx.moveTo(point.x, point.y - size);
          ctx.lineTo(other.x, other.y - size);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = palette.cyan;
      ctx.fillStyle = palette.cyan;
      for (const bolt of game.bolts) {
        const point = project(bolt.x, bolt.z, roll);
        ctx.fillRect(point.x - 2, point.y - 10, 3, 12);
      }

      if (game.distance <= 2500) {
        const port = project(0, Math.max(0.08, game.distance / 2500), roll);
        const radius = 10 + (1 - Math.min(1, game.distance / 2500)) * 28;
        ctx.strokeStyle = palette.amber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(port.x, port.y - 24, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = palette.magenta;
        ctx.beginPath();
        ctx.moveTo(port.x - radius - 16, port.y - 24);
        ctx.lineTo(port.x + radius + 16, port.y - 24);
        ctx.moveTo(port.x, port.y - 40 - radius);
        ctx.lineTo(port.x, port.y - 8 + radius);
        ctx.stroke();
      }

      if (game.torpedo > 0) {
        const t = 1 - game.torpedo;
        const left = project(-0.12, 0.2 + t * 0.6, roll);
        const right = project(0.12, 0.2 + t * 0.6, roll);
        ctx.fillStyle = palette.amber;
        ctx.beginPath();
        ctx.arc(left.x, left.y - 20, 4, 0, Math.PI * 2);
        ctx.arc(right.x, right.y - 20, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      const ship = project(game.playerX, 0.12, roll);
      ctx.save();
      ctx.translate(ship.x, Math.min(height - 36, ship.y));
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

      for (const particle of game.particles) {
        ctx.globalAlpha = Math.max(0, particle.life * 2);
        ctx.strokeStyle = particle.color;
        ctx.strokeRect(particle.x, particle.y, 4, 4);
      }
      ctx.globalAlpha = 1;

      if (game.flash > 0) {
        ctx.fillStyle = palette.amber;
        ctx.globalAlpha = game.flash * 0.35;
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1;
      }

      void dt;
    };

    const finish = (result: 'won' | 'lost') => {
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
      playSound(result === 'won' ? 'victory' : 'hit');
    };

    const update = (dt: number) => {
      if (modeRef.current !== 'playing') return;
      const game = gameRef.current;
      const keySteer = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
      if (keySteer) game.targetX = Math.max(-0.85, Math.min(0.85, game.targetX + keySteer * dt * 1.6));
      game.playerX += (game.targetX - game.playerX) * Math.min(1, dt * 8);
      game.roll += ((game.targetX - game.playerX) * 1.4 - game.roll) * Math.min(1, dt * 6);

      const speed = game.distance < 2500 ? 1.18 : 1;
      if (game.torpedo <= 0) {
        game.distance -= (20000 / RUN_SECONDS) * speed * dt;
      }
      game.invuln = Math.max(0, game.invuln - dt);
      game.flash = Math.max(0, game.flash - dt);
      game.spawnIn -= dt;

      if (game.distance > 2500 && game.spawnIn <= 0) {
        const kinds: Obstacle['kind'][] = ['barrier', 'strut', 'turret'];
        const lane = [-0.62, 0, 0.62][Math.floor(Math.random() * 3)];
        game.obstacles.push({ z: 1, lane, kind: kinds[Math.floor(Math.random() * kinds.length)], hit: false });
        game.spawnIn = 0.55 + Math.random() * 0.35;
      }

      for (const obstacle of game.obstacles) obstacle.z -= dt * (game.distance < 2500 ? 0.55 : 0.42);
      game.obstacles = game.obstacles.filter((obstacle) => obstacle.z > 0.02);

      for (const bolt of game.bolts) bolt.z -= dt * 1.4;
      game.bolts = game.bolts.filter((bolt) => bolt.z > 0.05);
      for (const bolt of game.bolts) {
        for (const obstacle of game.obstacles) {
          if (!obstacle.hit && obstacle.kind === 'turret' && Math.abs(obstacle.z - bolt.z) < 0.06 && Math.abs(obstacle.lane - bolt.x) < 0.28) {
            obstacle.hit = true;
            game.hits += 1;
            const point = project(obstacle.lane, obstacle.z, game.roll);
            burst(point.x, point.y, '#ffc56b');
            playSound('boom');
          }
        }
      }

      if (game.invuln <= 0 && game.torpedo <= 0) {
        for (const obstacle of game.obstacles) {
          if (!obstacle.hit && obstacle.z < 0.16 && Math.abs(obstacle.lane - game.playerX) < 0.28) {
            obstacle.hit = true;
            game.shields -= 1;
            game.invuln = 1.15;
            game.flash = 0.35;
            playSound('hit');
            if (game.shields <= 0) {
              finish('lost');
              return;
            }
          }
        }
      }

      if (game.distance <= 2500 && game.torpedo <= 0) {
        game.lockBeep -= dt;
        if (game.lockBeep <= 0) {
          playSound('lock');
          game.lockBeep = game.distance < 1200 ? 0.28 : 0.55;
        }
      }

      if (game.torpedo > 0) {
        game.torpedo -= dt * 0.85;
        if (game.torpedo <= 0) {
          game.flash = 0.8;
          const port = project(0, 0.2, game.roll);
          burst(port.x, port.y - 20, '#5ce1ff');
          playSound('boom');
          finish('won');
          return;
        }
      } else if (game.distance <= 0) {
        game.distance = 0;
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

    const loop = (time: number) => {
      if (!running) return;
      const dt = Math.min(0.033, (time - last) / 1000);
      last = time;
      resize();
      update(dt);
      drawWorld(time, dt);
      if (!reduceMotion || modeRef.current === 'playing') frame = requestAnimationFrame(loop);
    };

    const fire = () => {
      if (modeRef.current !== 'playing') return;
      const game = gameRef.current;
      if (game.torpedo > 0) return;
      if (game.distance <= 2500) {
        game.torpedo = 1;
        playSound('torpedo');
        return;
      }
      game.bolts.push({ x: game.playerX - 0.08, z: 0.2 }, { x: game.playerX + 0.08, z: 0.2 });
      playSound('laser');
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && modeRef.current !== 'ambient') {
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
      if (modeRef.current !== 'playing') {
        const rect = canvas.getBoundingClientRect();
        pointerX = ((clientX - rect.left) / rect.width - 0.5) * 2;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      gameRef.current.targetX = Math.max(-0.85, Math.min(0.85, ((clientX - rect.left) / rect.width - 0.5) * 1.8));
    };
    const onPointerMove = (event: PointerEvent) => {
      pointerY = 0;
      steerFromEvent(event.clientX);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (modeRef.current !== 'playing') return;
      steerFromEvent(event.clientX);
      fire();
    };
    const onScroll = () => {
      scrollY = window.scrollY;
    };

    resize();
    drawWorld(performance.now(), 0);
    frame = requestAnimationFrame(loop);
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('scroll', onScroll, { passive: true });
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);

    const api = {
      start: () => {
        gameRef.current = createGame();
        modeRef.current = 'playing';
        setMode('playing');
        playSound('click');
      },
      win: () => finish('won'),
      fire,
    };
    (window as Window & { __trenchRun?: typeof api }).__trenchRun = api;

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('scroll', onScroll);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const start = () => {
    gameRef.current = createGame();
    modeRef.current = 'playing';
    setMode('playing');
    playSound('click');
  };
  const exit = () => {
    modeRef.current = 'ambient';
    setMode('ambient');
  };

  return (
    <div className={`trench-stage ${mode === 'ambient' ? '' : 'is-active'}`.trim()}>
      <canvas
        ref={canvasRef}
        className="hero-canvas"
        aria-hidden={mode === 'ambient'}
        aria-label={mode === 'playing' ? 'Trench Run flight canvas' : undefined}
      />
      {mode === 'ambient' ? (
        <div className="page-width hero-copy">
          {children}
          <div className="hero-actions kinetic kinetic-5">
            <button className="btn btn-primary trench-launch" type="button" onClick={start}>
              Launch Trench Run
            </button>
            <a className="btn" href="#agent">
              Ask Will’s Agent
            </a>
            <a className="text-link" href={site.links.linkedin}>
              LinkedIn
            </a>
            <a className="text-link" href={site.links.github}>
              GitHub
            </a>
            <a className="text-link" href={site.links.email}>
              Email
            </a>
          </div>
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
          <div className="trench-hud-controls">
            <button
              type="button"
              className="btn"
              aria-pressed={soundOn}
              onClick={() => {
                const next = !isSoundEnabled();
                void setSoundEnabled(next);
              }}
            >
              {soundOn ? 'Sound On' : 'Sound Off'}
            </button>
            <button type="button" className="btn trench-fire" onClick={() => (window as Window & { __trenchRun?: { fire: () => void } }).__trenchRun?.fire()}>
              Fire
            </button>
            <button type="button" className="btn" onClick={exit}>
              Exit
            </button>
          </div>
        </div>
      ) : null}

      {mode === 'won' ? (
        <div className="trench-overlay" role="dialog" aria-labelledby="victory-title">
          <p className="mono">TARGET DESTROYED</p>
          <h2 id="victory-title">Great shot, kid!</h2>
          <img src="/images/han-yahoo.gif" alt="Han Solo saying Yahoo!" width={200} height={180} />
          <p className="mono">
            Time {hud.time.toFixed(1)}s · Shields {hud.shields} · Targets hit {hud.hits}
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" type="button" onClick={start}>
              Play Again
            </button>
            <button className="btn" type="button" onClick={exit}>
              Back to Portfolio
            </button>
          </div>
        </div>
      ) : null}

      {mode === 'lost' ? (
        <div className="trench-overlay" role="dialog" aria-labelledby="defeat-title">
          <p className="mono">SHIELDS DEPLETED</p>
          <h2 id="defeat-title">Try Again</h2>
          <div className="hero-actions">
            <button className="btn btn-primary" type="button" onClick={start}>
              Play Again
            </button>
            <button className="btn" type="button" onClick={exit}>
              Back to Portfolio
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
