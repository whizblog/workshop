import './globals.css';
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  title: { default: 'Workshop', template: '%s · Workshop' },
  description: 'A guided codelab platform with lessons authored in Whiz.',
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="workshop">
        <a className="skip" href="#main">
          Skip to content
        </a>
        <div className="shell">
          <header className="topbar">
            <a className="brand" href="/">
              workshop /
            </a>
            <nav aria-label="Main">
              <a href="/">Courses</a>
              <a href="https://github.com/whizblog/workshop">Source ↗</a>
            </nav>
          </header>
          <main id="main">{children}</main>
          <footer>
            <span>A little structure. A lot to learn.</span>
            <span>
              Content powered by <a href="https://whiz.pub">Whiz</a> · MIT
              starter
            </span>
          </footer>
        </div>
      </body>
    </html>
  );
}
