'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export function CaseMotion({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scroller = rootRef.current?.querySelector<HTMLElement>('.case-scroll');
    if (scroller) scroller.scrollTop = 0;
  }, [pathname]);

  return (
    <div ref={rootRef} className="case-motion">
      {children}
    </div>
  );
}
