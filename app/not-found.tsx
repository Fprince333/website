export default function NotFound() {
  return (
    <div className="page-width not-found">
      <h1>Page not found</h1>
      <p>That route is not part of this site.</p>
      <p>
        <a className="btn btn-primary" href="/">
          Back to home
        </a>
      </p>
    </div>
  );
}
