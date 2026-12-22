'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SoundToggle } from '@/components/SoundToggle';
import { ThemeToggle } from '@/components/ThemeToggle';

const links = [
  { href: '/#work', label: 'Work' },
  { href: '/#agent', label: 'Agent' },
  { href: '/#triage', label: 'Triage' },
  { href: '/#experience', label: 'Experience' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const onHome = pathname === '/';

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="wordmark">
          Will <span>Smith</span>
        </Link>
        <nav className="nav" aria-label="Primary">
          {links.map((link) => (
            <a key={link.href} href={onHome ? link.href.replace('/', '') : link.href}>
              {link.label}
            </a>
          ))}
          <div className="nav-tools">
            <ThemeToggle />
            <SoundToggle />
          </div>
        </nav>
      </div>
    </header>
  );
}
