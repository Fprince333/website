'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SoundToggle } from '@/components/SoundToggle';
import { ThemeToggle } from '@/components/ThemeToggle';

export function SiteHeader() {
  const pathname = usePathname();
  const onHome = pathname === '/';

  return (
    <header className={onHome ? 'site-header is-cockpit' : 'site-header'}>
      <div className="site-header-inner">
        <Link href="/" className="wordmark" aria-label="Will Smith home">
          WILL <span>SMITH</span>
        </Link>
        <nav className="nav" aria-label="Primary">
          {onHome ? null : (
            <a href="/#work">Work</a>
          )}
          <div className="nav-tools">
            <ThemeToggle />
            <SoundToggle />
          </div>
          <div className="nav-contact">
            <a href="https://www.linkedin.com/in/lwilsonsmith">LinkedIn</a>
            <a href="https://github.com/Fprince333">GitHub</a>
            <a href="mailto:lwilsonsmith@gmail.com">Email</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
