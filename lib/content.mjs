import { cache } from 'react';
import { loadPosts } from './whiz.mjs';
export function groupCourses(posts) {
  const groups = new Map();
  const slugs = new Set(posts.map((p) => p.slug));
  for (const post of posts) {
    const m = post.metadata;
    if (
      typeof m.course !== 'string' ||
      !m.course ||
      typeof m.course_title !== 'string' ||
      !Number.isInteger(m.order) ||
      m.order < 1 ||
      !Number.isInteger(m.minutes) ||
      m.minutes < 1 ||
      !Array.isArray(m.prerequisites) ||
      m.prerequisites.some((s) => !slugs.has(s) || s === post.slug)
    )
      throw new Error(
        `Invalid course metadata or missing prerequisite: ${post.slug}`,
      );
    if (!groups.has(m.course))
      groups.set(m.course, {
        id: m.course,
        title: m.course_title,
        lessons: [],
      });
    const group = groups.get(m.course);
    if (
      group.title !== m.course_title ||
      group.lessons.some((p) => p.metadata.order === m.order)
    )
      throw new Error(`Conflicting course title or lesson order: ${post.slug}`);
    group.lessons.push(post);
  }
  return [...groups.values()].map((course) => ({
    ...course,
    lessons: course.lessons.sort((a, b) => a.metadata.order - b.metadata.order),
  }));
}
export const getCourses = cache(async () => {
  if (process.env.WHIZ_STATIC_EXPORT !== '1') {
    const { connection } = await import('next/server.js');
    await connection();
  }
  return groupCourses(await loadPosts('workshop'));
});
