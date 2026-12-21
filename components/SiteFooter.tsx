import { site } from '@/lib/content';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>© {new Date().getFullYear()} Will Smith · {site.location}</p>
        <div className="footer-links">
          <a href={site.links.linkedin}>LinkedIn</a>
          <a href={site.links.github}>GitHub</a>
          <a href={site.links.email}>Email</a>
        </div>
      </div>
    </footer>
  );
}
