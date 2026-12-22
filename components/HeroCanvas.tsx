'use client';

import { useEffect, useRef } from 'react';

type Star = { x: number; y: number; z: number; r: number };

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stars: Star[] = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.62,
      z: 0.3 + Math.random() * 0.7,
      r: 0.4 + Math.random() * 1.1,
    }));

    let width = 0;
    let height = 0;
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let scrollY = 0;
    let running = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      const styles = getComputedStyle(document.documentElement);
      const ink = styles.getPropertyValue('--ink').trim() || '#f4f0ff';
      const cyan = styles.getPropertyValue('--accent-cyan').trim() || '#5ce1ff';
      const magenta = styles.getPropertyValue('--accent-magenta').trim() || '#ff7ad9';
      const amber = styles.getPropertyValue('--accent-amber').trim() || '#ffc56b';
      const canvasColor = styles.getPropertyValue('--surface-canvas').trim() || '#0b0a14';

      pointerX += (targetX - pointerX) * 0.06;
      pointerY += (targetY - pointerY) * 0.06;

      context.clearRect(0, 0, width, height);
      context.fillStyle = canvasColor;
      context.fillRect(0, 0, width, height);

      const horizon = height * 0.78 + pointerY * 6 + Math.min(scrollY, 80) * 0.02;
      const glow = context.createLinearGradient(0, horizon - 80, 0, horizon + 40);
      glow.addColorStop(0, 'transparent');
      glow.addColorStop(0.55, cyan);
      glow.addColorStop(0.78, magenta);
      glow.addColorStop(1, amber);
      context.globalAlpha = 0.18;
      context.fillStyle = glow;
      context.fillRect(0, horizon - 90, width, 140);
      context.globalAlpha = 1;

      context.fillStyle = ink;
      for (const star of stars) {
        const x = ((star.x + pointerX * 0.02 * star.z) % 1) * width;
        const y = star.y * height + pointerY * 6 * star.z;
        context.globalAlpha = 0.25 + star.z * 0.45;
        context.beginPath();
        context.arc(x, y, star.r, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;

      context.strokeStyle = cyan;
      context.globalAlpha = 0.28;
      context.lineWidth = 1;
      const vanishX = width * 0.5 + pointerX * 28;
      const rows = 14;
      for (let i = 0; i <= rows; i += 1) {
        const t = i / rows;
        const y = horizon + t * t * (height - horizon + 40);
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(width, y);
        context.stroke();
      }
      const cols = 18;
      for (let i = 0; i <= cols; i += 1) {
        const x = (i / cols) * width;
        context.beginPath();
        context.moveTo(vanishX, horizon);
        context.lineTo(x + pointerX * 10, height + 20);
        context.stroke();
      }
      context.globalAlpha = 0.9;
      context.strokeStyle = magenta;
      context.beginPath();
      context.moveTo(0, horizon);
      context.lineTo(width, horizon);
      context.stroke();
      context.globalAlpha = 1;

      if (!reduceMotion && running) {
        frame = requestAnimationFrame(draw);
      }
      void time;
    };

    const onPointer = (event: PointerEvent) => {
      if (reduceMotion) return;
      const rect = canvas.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
      if (reduceMotion) draw(0);
    };

    resize();
    draw(0);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointer);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
