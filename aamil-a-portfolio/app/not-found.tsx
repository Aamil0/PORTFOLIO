import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main" className="not-found">
      <p className="not-found__code">404 / LOST IN THE INK</p>
      <h1>
        This page is not
        <br />
        part of the story.
      </h1>
      <p>The link may be out of date, or the page may have moved.</p>
      <Link href="/" className="btn btn--primary">
        Back to the portfolio
      </Link>
    </main>
  );
}
