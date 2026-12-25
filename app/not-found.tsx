import { CockpitLink } from '@/components/CockpitLink';

export default function NotFound() {
  return (
    <div className="page-width not-found">
      <h1>Page not found</h1>
      <p>That route is not part of this site.</p>
      <p>
        <CockpitLink className="btn btn-primary" href="/" target={null}>
          Back to home
        </CockpitLink>
      </p>
    </div>
  );
}
