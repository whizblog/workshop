'use client';
import { useEffect, useState } from 'react';
const storageKey = 'whiz-workshop-completed-v1';
function readCompleted() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(value)
      ? value.filter((x) => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}
export default function Progress({ slugs, current }) {
  const [completed, setCompleted] = useState([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setCompleted(readCompleted());
    setReady(true);
    const sync = (event) => setCompleted(event.detail || readCompleted());
    window.addEventListener('whiz-workshop-progress', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('whiz-workshop-progress', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const count = slugs.filter((slug) => completed.includes(slug)).length;
  const done = completed.includes(current);
  function toggle() {
    const stored = readCompleted();
    const next = stored.includes(current)
      ? stored.filter((s) => s !== current)
      : [...stored, current];
    setCompleted(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
    window.dispatchEvent(
      new CustomEvent('whiz-workshop-progress', { detail: next }),
    );
  }
  return (
    <div className={current ? 'completion' : 'progress'}>
      <div aria-live="polite">
        {count} of {slugs.length} lessons complete
      </div>
      <progress
        value={count}
        max={slugs.length}
        aria-label="Course completion"
      />
      {current && (
        <>
          <button
            className="button"
            disabled={!ready}
            aria-pressed={done}
            onClick={toggle}
          >
            {done ? '✓ Completed — mark incomplete' : 'Mark lesson complete'}
          </button>
          <p>
            Progress stays in this browser. You can read lessons in any order.
          </p>
        </>
      )}
    </div>
  );
}
