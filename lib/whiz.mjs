import fixtures from '../content/fixtures.json' with { type: 'json' };

const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export class WhizError extends Error {
  constructor(status) {
    super(
      `Whiz API request failed (${status}). Check your credentials, account verification, and quotas.`,
    );
    this.status = status;
  }
}

export function createWhizClient({
  apiKey,
  baseUrl = 'https://api.whiz.pub/v1',
  fetchImpl = fetch,
} = {}) {
  if (!apiKey)
    throw new Error('Set WHIZ_API_KEY on the server when WHIZ_SOURCE=api.');
  const base = new URL(baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
  if (
    base.protocol !== 'https:' &&
    !(
      base.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)
    )
  ) {
    throw new Error(
      'WHIZ_API_URL must use HTTPS (HTTP is allowed only on localhost).',
    );
  }
  if (base.username || base.password || base.search || base.hash)
    throw new Error('WHIZ_API_URL must be a plain API base URL.');
  async function request(path, { method = 'GET', body } = {}) {
    const response = await fetchImpl(new URL(path, base), {
      method,
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) throw new WhizError(response.status);
    return response.json();
  }
  const slugPath = (slug) => {
    if (!validSlug.test(slug)) throw new Error('Invalid content slug.');
    return `posts/${encodeURIComponent(slug)}`;
  };
  return {
    list: (query) => request(`posts?${new URLSearchParams(query)}`),
    get: (slug) => request(slugPath(slug)),
    upsert: (post) => {
      slugPath(post.slug);
      return request('posts', { method: 'POST', body: post });
    },
  };
}

function validatePost(post) {
  if (
    !post ||
    !validSlug.test(post.slug) ||
    typeof post.title !== 'string' ||
    typeof post.content !== 'string' ||
    !Array.isArray(post.tags)
  ) {
    throw new Error(
      'Malformed Whiz post. Expected slug, title, Markdown content, and tags.',
    );
  }
  if (
    !post.metadata ||
    typeof post.metadata !== 'object' ||
    Array.isArray(post.metadata)
  )
    throw new Error(`Missing metadata for ${post.slug}.`);
  if (Number.isNaN(Date.parse(post.date)))
    throw new Error(`Invalid date for ${post.slug}.`);
  return post;
}

export async function readPublishedPosts(client, starter) {
  const summaries = [];
  let offset = 0;
  while (true) {
    const page = await client.list({
      type: 'post',
      status: 'published',
      tag: `starter-${starter}`,
      limit: '100',
      offset: String(offset),
    });
    if (
      !Array.isArray(page.posts) ||
      !Number.isInteger(page.total) ||
      page.total < 0
    )
      throw new Error('Malformed Whiz list response.');
    if (page.posts.length === 0 && offset < page.total)
      throw new Error(
        'Whiz pagination stopped before all content was read. Retry the request.',
      );
    summaries.push(...page.posts);
    offset += page.posts.length;
    if (offset >= page.total) break;
    if (offset >= 10000)
      throw new Error('Too many sample posts. Narrow your starter tag.');
  }
  const slugs = [
    ...new Set(
      summaries.filter((p) => p.status === 'published').map((p) => p.slug),
    ),
  ];
  const details = [];
  for (let i = 0; i < slugs.length; i += 4) {
    details.push(
      ...(await Promise.all(
        slugs.slice(i, i + 4).map((slug) => client.get(slug)),
      )),
    );
  }
  return details
    .filter(
      (p) =>
        p.status === 'published' &&
        p.post_type === 'post' &&
        p.tags?.includes(`starter-${starter}`) &&
        p.metadata?.starter === starter,
    )
    .map(validatePost);
}

export async function loadPosts(starter, env = process.env) {
  const source = env.WHIZ_SOURCE || 'fixtures';
  let posts;
  if (source === 'fixtures') {
    posts = fixtures
      .filter(
        (p) => p.status === 'published' && p.metadata?.starter === starter,
      )
      .map(validatePost);
  } else if (source === 'api') {
    posts = await readPublishedPosts(
      createWhizClient({ apiKey: env.WHIZ_API_KEY, baseUrl: env.WHIZ_API_URL }),
      starter,
    );
  } else throw new Error('WHIZ_SOURCE must be fixtures or api.');
  return posts.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}
