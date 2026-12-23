'use client';

import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

const CUT = 10;

export function CraftFrame({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const polyRef = useRef<SVGPolygonElement>(null);
  const gradientId = useId().replace(/:/g, '');

  useLayoutEffect(() => {
    const node = ref.current;
    const svg = svgRef.current;
    const poly = polyRef.current;
    if (!node || !svg || !poly) return;

    let lastW = 0;
    let lastH = 0;

    const measure = () => {
      const w = node.clientWidth;
      const h = node.clientHeight;
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      if (w > 1 && h > 1) {
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        poly.setAttribute(
          'points',
          `${CUT},0.5 ${w - CUT},0.5 ${w - 0.5},${CUT} ${w - 0.5},${h - CUT} ${w - CUT},${h - 0.5} ${CUT},${h - 0.5} 0.5,${h - CUT} 0.5,${CUT}`,
        );
        svg.style.opacity = '1';
      } else {
        svg.style.opacity = '0';
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className ? `craft-frame ${className}` : 'craft-frame'}>
      <svg
        ref={svgRef}
        className="craft-frame-svg"
        width="100%"
        height="100%"
        aria-hidden="true"
        style={{ opacity: 0 }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--accent-cyan)" />
            <stop offset="1" stopColor="var(--accent-magenta)" />
          </linearGradient>
        </defs>
        <polygon ref={polyRef} points="" fill="none" stroke={`url(#${gradientId})`} strokeWidth="1" />
      </svg>
      <div className="craft-frame-body">{children}</div>
    </div>
  );
}
