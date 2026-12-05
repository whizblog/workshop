import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createWhizClient,
  readPublishedPosts,
  loadPosts,
} from '../lib/whiz.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';

const starter = JSON.parse(
  await (
    await import('node:fs/promises')
  ).readFile(new URL('../package.json', import.meta.url), 'utf8'),
).name.replace('@whizblog/', '');
const item = (slug, status = 'published') => ({
  slug,
  title: slug,
  status,
  content: '# Hello',
  post_type: 'post',
  tags: [`starter-${starter}`],
  metadata: { starter },
  date: '2026-11-20T10:00:00Z',
});

test('reads every page and excludes drafts even if publication status changes during fetching', async () => {
  const offsets = [];
  const client = {
    list: async (query) => {
      assert.equal(query.status, 'published');
      assert.equal(query.tag, `starter-${starter}`);
      offsets.push(query.offset);
      return query.offset === '0'
        ? { posts: [item('first')], total: 2 }
        : { posts: [item('second')], total: 2 };
    },
    get: async (slug) => item(slug, slug === 'second' ? 'draft' : 'published'),
  };
  assert.deepEqual(
    (await readPublishedPosts(client, starter)).map((p) => p.slug),
    ['first'],
  );
  assert.deepEqual(offsets, ['0', '1']);
});

test('rejects incomplete pagination instead of publishing a partial site', async () => {
  await assert.rejects(
    readPublishedPosts(
      { list: async () => ({ posts: [], total: 3 }) },
      starter,
    ),
    /pagination/,
  );
});

test('API failures stay failures and never switch to fixtures', async () => {
  const client = createWhizClient({
    apiKey: 'test-placeholder',
    fetchImpl: async () => new Response('{}', { status: 401 }),
  });
  await assert.rejects(client.list({}), /401/);
  await assert.rejects(
    loadPosts(starter, { WHIZ_SOURCE: 'api' }),
    /WHIZ_API_KEY/,
  );
});

test('transport keeps credentials in headers, refuses redirects, and validates slug paths', async () => {
  const client = createWhizClient({
    apiKey: 'test-placeholder',
    fetchImpl: async (url, init) => {
      assert.equal(url.origin, 'https://api.whiz.pub');
      assert.equal(init.headers.Authorization, 'Bearer test-placeholder');
      assert.equal(init.redirect, 'error');
      assert.equal(init.cache, 'no-store');
      return new Response('{}');
    },
  });
  await client.get('sample');
  assert.throws(() => client.get('../settings'), /slug/);
  assert.throws(
    () =>
      createWhizClient({
        apiKey: 'test-placeholder',
        baseUrl: 'http://example.com/v1',
      }),
    /HTTPS/,
  );
});

test('Markdown strips executable HTML and unsafe URLs while preserving code', () => {
  const html = renderMarkdown(
    '<script>alert(1)</script>\n\n[bad](javascript:alert(1))\n\n<img src="x" onerror="alert(1)">\n\n```js\nconst x = 1;\n```',
  );
  assert.doesNotMatch(html, /<script|javascript:|onerror=/);
  assert.match(html, /<pre><code/);
});

test('fixture content loads without credentials and stays scoped to the starter', async () => {
  const posts = await loadPosts(starter, {});
  assert.ok(posts.length >= 3);
  assert.ok(
    posts.every(
      (p) => p.status === 'published' && p.metadata.starter === starter,
    ),
  );
});
