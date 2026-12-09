'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
const key = 'whiz-workshop-completed-v1';
function stored() {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export default function Curriculum({ courses }) {
  const [completed, setCompleted] = useState([]),
    [minutes, setMinutes] = useState(30),
    [filter, setFilter] = useState('all');
  useEffect(() => {
    setCompleted(stored());
    const sync = () => setCompleted(stored());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const lessons = courses.flatMap((c) => c.lessons),
    remaining = lessons.filter((p) => !completed.includes(p.slug)),
    available = remaining.filter((p) =>
      p.metadata.prerequisites.every((s) => completed.includes(s)),
    ),
    next = available.find((p) => p.metadata.minutes <= minutes);
  return (
    <div className="curriculum-desk">
      <aside className="learning-rail">
        <h1>Workshop</h1>
        <span>YOUR LEARNING BENCH</span>
        <strong>
          {lessons.filter((p) => completed.includes(p.slug)).length} /{' '}
          {lessons.length}
        </strong>
        <progress
          value={lessons.filter((p) => completed.includes(p.slug)).length}
          max={lessons.length || 1}
          aria-label="Completed lessons"
        />
        <p>
          {remaining.reduce((n, p) => n + p.metadata.minutes, 0)} minutes
          remaining
        </p>
        <label>
          Time available
          <select
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
          >
            <option value="5">5 minutes</option>
            <option value="10">10 minutes</option>
            <option value="20">20 minutes</option>
            <option value="30">30 minutes</option>
          </select>
        </label>
        <section className="next-lesson">
          <h2>Next session</h2>
          {next ? (
            <>
              <Link href={'/lessons/' + next.slug}>{next.title}</Link>
              <p>{next.metadata.minutes} min · Prerequisites complete</p>
            </>
          ) : (
            <p>
              {remaining.length
                ? 'No ready lesson fits this time. Choose a longer session.'
                : 'All lessons complete.'}
            </p>
          )}
        </section>
        <label>
          Show
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All lessons</option>
            <option value="ready">Ready to start</option>
            <option value="remaining">Unfinished</option>
          </select>
        </label>
      </aside>
      <div className="curriculum-courses">
        {courses.map((course) => (
          <section className="curriculum-course" key={course.id}>
            <h2>{course.title}</h2>
            <ol>
              {course.lessons.map((p) => {
                const done = completed.includes(p.slug),
                  ready = p.metadata.prerequisites.every((s) =>
                    completed.includes(s),
                  );
                if (
                  (filter === 'ready' && (!ready || done)) ||
                  (filter === 'remaining' && done)
                )
                  return null;
                return (
                  <li
                    key={p.slug}
                    className={
                      done
                        ? 'lesson-done'
                        : ready
                          ? 'lesson-ready'
                          : 'lesson-prerequisite'
                    }
                  >
                    <span className="lesson-order">{p.metadata.order}</span>
                    <div>
                      <Link href={'/lessons/' + p.slug}>{p.title}</Link>
                      <p>{p.summary}</p>
                      <small>
                        {done
                          ? 'Completed'
                          : ready
                            ? 'Ready to start'
                            : 'Recommended first: ' +
                              p.metadata.prerequisites
                                .map(
                                  (s) =>
                                    lessons.find((l) => l.slug === s)?.title ||
                                    s,
                                )
                                .join(', ')}
                      </small>
                    </div>
                    <span>{p.metadata.minutes} min</span>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
