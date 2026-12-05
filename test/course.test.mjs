import test from 'node:test';
import assert from 'node:assert/strict';
import { loadPosts } from '../lib/whiz.mjs';
import { groupCourses } from '../lib/content.mjs';
test('fixture course is ordered and all prerequisite references resolve', async () => {
  const courses = groupCourses(await loadPosts('workshop', {}));
  assert.equal(courses.length, 1);
  assert.equal(courses[0].lessons[0].slug, 'workshop-begin');
});
test('missing prerequisites fail rather than produce broken links', () => {
  assert.throws(
    () =>
      groupCourses([
        {
          slug: 'x',
          metadata: {
            course: 'one',
            course_title: 'One',
            order: 1,
            minutes: 2,
            prerequisites: ['missing'],
          },
        },
      ]),
    /prerequisite/,
  );
});
