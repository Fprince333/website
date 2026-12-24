'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SoundToggle } from '@/components/SoundToggle';
import { ThemeToggle } from '@/components/ThemeToggle';
import { dispatchCockpitAction, setPendingCockpitTarget } from '@src/lib/cockpitNav';
import { playSound, unlockAudio } from '@src/lib/soundEngine';

export function SiteHeader() {
  const pathname = usePathname();
  const onHome = pathname === '/';

  return (
    <header className="site-header is-cockpit">
      <div className="site-header-inner">
        <Link
          href="/"
          scroll={false}
          className="wordmark"
          aria-label="Will Smith home"
          onClick={(event) => {
            unlockAudio();
            if (onHome) {
              event.preventDefault();
              dispatchCockpitAction({ type: 'go-horizon' });
              return;
            }
            playSound('click');
            setPendingCockpitTarget(null);
          }}
        >
          WILL <span>SMITH</span>
        </Link>
        <nav className="nav" aria-label="Primary">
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
