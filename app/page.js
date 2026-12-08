import Link from 'next/link';
import { getCourses } from '../lib/content.mjs';
import Progress from '../components/Progress';
export default async function Home() {
  const courses = await getCourses();
  const lessons = courses.flatMap((c) => c.lessons);
  return (
    <>
      <section className="hero workshop-hero">
        <div>
          <span className="eyebrow">Learn by making / powered by Whiz</span>
          <h1>
            A small workshop.
            <br />
            <span>A useful new skill.</span>
          </h1>
          <p>
            Practical guides with a clear next step. Pick a course, follow the
            checkpoints, and leave with something that works.
          </p>
          <div className="stats">
            <span>
              {courses.length} course{courses.length !== 1 ? 's' : ''}
            </span>
            <span>{lessons.length} hands-on lessons</span>
            <span>
              {lessons.reduce((sum, p) => sum + p.metadata.minutes, 0)} minutes
              of making
            </span>
          </div>
        </div>
        <div className="workshop-art" aria-hidden="true">
          <div className="book book-back">Learn.</div>
          <div className="book book-front">
            Make
            <br />
            something.
          </div>
          <span className="book-note">One useful skill at a time.</span>
        </div>
      </section>
      {courses.map((course) => (
        <section className="course" key={course.id}>
          <div className="course-top">
            <div>
              <span className="eyebrow">Guided codelab</span>
              <h2>{course.title}</h2>
              <Progress slugs={course.lessons.map((p) => p.slug)} />
            </div>
            <Link
              className="button"
              href={`/lessons/${course.lessons[0].slug}`}
            >
              Start learning →
            </Link>
          </div>
          <ol className="lessons">
            {course.lessons.map((lesson, i) => (
              <li key={lesson.slug}>
                <Link href={`/lessons/${lesson.slug}`}>
                  <span className="number">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <div className="lesson-title">{lesson.title}</div>
                    <div className="lesson-detail">{lesson.summary}</div>
                  </div>
                  <span className="lesson-time">
                    {lesson.metadata.minutes} min →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
      {!courses.length && (
        <p className="empty">
          No published lessons yet. Add this starter's tag and course metadata
          to your Whiz posts.
        </p>
      )}
      <p className="panel-note">
        Lessons are Markdown in Whiz. This frontend turns metadata into courses
        and keeps progress on your device.
      </p>
    </>
  );
}
