import { WhizError } from './whiz.mjs';

export async function seedFixtures(
  client,
  fixtures,
  { status = 'draft', update = false } = {},
) {
  if (!['draft', 'published'].includes(status))
    throw new Error('Invalid seed status.');
  const pending = [];
  // Finish all collision checks before the first write.
  for (const fixture of fixtures) {
    let existing;
    try {
      existing = await client.get(fixture.slug);
    } catch (error) {
      if (!(error instanceof WhizError && error.status === 404)) throw error;
    }
    if (existing) {
      if (existing.metadata?.starter !== fixture.metadata.starter)
        throw new Error(
          `Refusing to overwrite unrelated content at ${fixture.slug}.`,
        );
      if (!update)
        throw new Error(
          `${fixture.slug} already exists. Review your sample content, then pass --update to replace it.`,
        );
    }
    pending.push({ ...fixture, status });
  }
  for (const post of pending) await client.upsert(post);
  return pending;
}
