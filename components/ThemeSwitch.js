'use client';
import { useEffect, useState } from 'react';
export default function ThemeSwitch() {
  const [theme, setTheme] = useState(null);
  useEffect(() => {
    const sync = () => setTheme(document.documentElement.dataset.theme);
    sync();
    window.addEventListener('whiz:themechange', sync);
    return () => window.removeEventListener('whiz:themechange', sync);
  }, []);
  return (
    <div className="theme-switch" role="group" aria-label="Color theme">
      {['light', 'dark'].map((value) => (
        <button
          key={value}
          type="button"
          aria-label={`Use ${value} theme`}
          aria-pressed={theme === value}
          onClick={() => window.whizTheme?.set(value)}
        >
          {value === 'light' ? 'Light' : 'Dark'}
        </button>
      ))}
    </div>
  );
}
