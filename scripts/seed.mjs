import { readFile } from 'node:fs/promises';
import { createWhizClient } from '../lib/whiz.mjs';
import { seedFixtures } from '../lib/seed.mjs';

const args = new Set(process.argv.slice(2));
for (const arg of args)
  if (!['--publish', '--update', '--dry-run'].includes(arg))
    throw new Error(`Unknown option: ${arg}`);
const fixtures = JSON.parse(
  await readFile(new URL('../content/fixtures.json', import.meta.url), 'utf8'),
);
const status = args.has('--publish') ? 'published' : 'draft';
if (args.has('--dry-run')) {
  console.log(
    JSON.stringify(
      fixtures.map((p) => ({ slug: p.slug, status })),
      null,
      2,
    ),
  );
} else {
  const client = createWhizClient({
    apiKey: process.env.WHIZ_API_KEY,
    baseUrl: process.env.WHIZ_API_URL,
  });
  const posts = await seedFixtures(client, fixtures, {
    status,
    update: args.has('--update'),
  });
  for (const post of posts) console.log(`${post.status}: ${post.slug}`);
}
