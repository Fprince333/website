'use client';

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

const CUT = 10;

export function CraftFrame({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const gradientId = useId().replace(/:/g, '');
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;

    const measure = () => {
      const w = node.clientWidth;
      const h = node.clientHeight;
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const { w, h } = size;
  const points =
    w > 1 && h > 1
      ? `${CUT},0.5 ${w - CUT},0.5 ${w - 0.5},${CUT} ${w - 0.5},${h - CUT} ${w - CUT},${h - 0.5} ${CUT},${h - 0.5} 0.5,${h - CUT} 0.5,${CUT}`
      : '';

  return (
    <div ref={ref} className={className ? `craft-frame ${className}` : 'craft-frame'}>
      {points ? (
        <svg className="craft-frame-svg" viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="var(--accent-cyan)" />
              <stop offset="1" stopColor="var(--accent-magenta)" />
            </linearGradient>
          </defs>
          <polygon points={points} fill="none" stroke={`url(#${gradientId})`} strokeWidth="1" />
        </svg>
      ) : null}
      <div className="craft-frame-body">{children}</div>
    </div>
  );
}
