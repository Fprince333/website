'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { setPendingCockpitTarget, type CockpitModule } from '@src/lib/cockpitNav';
import { playSound, unlockAudio } from '@src/lib/soundEngine';

export function CockpitLink({
  href,
  target,
  className,
  children,
}: {
  href: string;
  target?: CockpitModule | null;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={target === undefined}
      className={className}
      onClick={() => {
        unlockAudio();
        playSound('click');
        if (target !== undefined) {
          setPendingCockpitTarget(target);
        }
      }}
    >
      {children}
    </Link>
  );
}
