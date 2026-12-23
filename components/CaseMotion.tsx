'use client';

import { useEffect, type ReactNode } from 'react';
import { playSound, unlockAudio } from '@src/lib/soundEngine';

export function CaseMotion({ children }: { children: ReactNode }) {
  useEffect(() => {
    playSound('deploy');
    playSound('typing');
  }, []);

  return (
    <div
      className="case-motion"
      onClick={(event) => {
        const link = (event.target as HTMLElement | null)?.closest('a');
        if (!link) return;
        const href = link.getAttribute('href');
        if (!href || href.startsWith('http') || href.startsWith('mailto:')) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        event.preventDefault();
        unlockAudio();
        playSound('click');
        playSound('retract');
        window.setTimeout(() => {
          window.location.href = href;
        }, 160);
      }}
    >
      {children}
    </div>
  );
}
