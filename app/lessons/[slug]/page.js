import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCourses } from '../../../lib/content.mjs';
import { renderMarkdown } from '../../../lib/markdown.mjs';
import Progress from '../../../components/Progress';
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const lesson = (await getCourses())
    .flatMap((c) => c.lessons)
    .find((p) => p.slug === slug);
  return lesson ? { title: lesson.title, description: lesson.summary } : {};
}
export default async function Lesson({ params }) {
  const { slug } = await params;
  const courses = await getCourses();
  const course = courses.find((c) => c.lessons.some((p) => p.slug === slug));
  if (!course) notFound();
  const index = course.lessons.findIndex((p) => p.slug === slug);
  const lesson = course.lessons[index];
  const previous = course.lessons[index - 1];
  const next = course.lessons[index + 1];
  const all = courses.flatMap((c) => c.lessons);
  return (
    <div className="reading-layout">
      <aside className="sidebar">
        <span className="eyebrow">{course.title}</span>
        <nav aria-label="Course lessons">
          {course.lessons.map((p, i) => (
            <Link
              key={p.slug}
              href={`/lessons/${p.slug}`}
              aria-current={p.slug === slug ? 'page' : undefined}
            >
              {String(i + 1).padStart(2, '0')} / {p.title}
            </Link>
          ))}
        </nav>
        <Progress slugs={course.lessons.map((p) => p.slug)} />
      </aside>
      <article className="article">
        <span className="eyebrow">
          Lesson {index + 1} / {course.lessons.length} ·{' '}
          {lesson.metadata.minutes} min
        </span>
        <h1>{lesson.title}</h1>
        <p className="dek">{lesson.summary}</p>
        {lesson.metadata.prerequisites.length > 0 && (
          <div className="prerequisites">
            Suggested first:
            {lesson.metadata.prerequisites.map((s) => (
              <Link key={s} href={`/lessons/${s}`}>
                {all.find((p) => p.slug === s)?.title}
              </Link>
            ))}
          </div>
        )}
        <div
          className="prose"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(lesson.content) }}
        />
        <Progress slugs={course.lessons.map((p) => p.slug)} current={slug} />
        <nav className="article-nav" aria-label="Lesson navigation">
          <span>
            {previous && (
              <Link href={`/lessons/${previous.slug}`}>← {previous.title}</Link>
            )}
          </span>
          <span>
            {next ? (
              <Link href={`/lessons/${next.slug}`}>{next.title} →</Link>
            ) : (
              <Link href="/">Return to courses →</Link>
            )}
          </span>
        </nav>
      </article>
    </div>
  );
}

export async function generateStaticParams() {
  if (process.env.WHIZ_STATIC_EXPORT !== '1') return [];
  const posts = (await getCourses()).flatMap((c) => c.lessons);
  return posts.map((post) => ({ slug: post.slug }));
}
