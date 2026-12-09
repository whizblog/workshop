import Link from 'next/link';
export default function NotFound() {
  return (
    <section style={{ padding: '40px 20px' }}>
      <h1>Page not found</h1>
      <p>This content is not available.</p>
      <Link href="/">Return to the workshop</Link>
    </section>
  );
}
