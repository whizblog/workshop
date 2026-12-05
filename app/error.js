'use client';
export default function ErrorPage({ reset }) {
  return (
    <section className="hero">
      <span className="eyebrow">Content unavailable</span>
      <h1>A pause in the story.</h1>
      <p>
        Content could not be loaded. If you manage this site, check its server
        logs and Whiz API configuration.
      </p>
      <button className="button" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
