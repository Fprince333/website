'use client';


type Kind = 'linkedin' | 'github' | 'email';

const links: { kind: Kind; label: string; href: string }[] = [
  { kind: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/lwilsonsmith' },
  { kind: 'github', label: 'GitHub', href: 'https://github.com/Fprince333' },
  { kind: 'email', label: 'Email', href: 'mailto:lwilsonsmith@gmail.com' },
];

function LinkIcon({ kind }: { kind: Kind }) {
  return (
    <svg className="hl-icon" aria-hidden="true" focusable="false" width="18" height="18"
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round">
      {kind === 'linkedin' && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M7.5 10.5V17M7.5 7h.01M11.5 17v-6.5M11.5 13.5c0-3.8 5.5-3.8 5.5 0V17" />
        </>
      )}
      {kind === 'github' && (
        <>
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </>
      )}
      {kind === 'email' && (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3.5 7 8.5 6 8.5-6" />
        </>
      )}
    </svg>
  );
}

export function HeaderLinks() {
  return (
    <div className="nav-contact hl-links">
      {links.map((link) => (
        <a key={link.kind} className="hl-link" data-link={link.kind} href={link.href}
          aria-label={link.label} title={link.label}>
          <LinkIcon kind={link.kind} />
          <span className="hl-label" aria-hidden="true">{link.label}</span>
        </a>
      ))}
    </div>
  );
}
