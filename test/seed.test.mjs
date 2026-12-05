import test from 'node:test';
import assert from 'node:assert/strict';
import { seedFixtures } from '../lib/seed.mjs';
import { WhizError } from '../lib/whiz.mjs';
const fixtures = [
  { slug: 'sample-one', metadata: { starter: 'sample' } },
  { slug: 'sample-two', metadata: { starter: 'sample' } },
];

test('seeds create drafts by default', async () => {
  const writes = [];
  await seedFixtures(
    {
      get: async () => {
        throw new WhizError(404);
      },
      upsert: async (p) => writes.push(p),
    },
    fixtures,
  );
  assert.deepEqual(
    writes.map((p) => p.status),
    ['draft', 'draft'],
  );
});
test('a collision at a later slug prevents every write', async () => {
  const writes = [];
  const client = {
    get: async (slug) => {
      if (slug === 'sample-one') throw new WhizError(404);
      return { metadata: { starter: 'other' } };
    },
    upsert: async (p) => writes.push(p),
  };
  await assert.rejects(
    seedFixtures(client, fixtures, { update: true }),
    /unrelated/,
  );
  assert.equal(writes.length, 0);
});
test('existing samples require an explicit update flag', async () => {
  const client = {
    get: async () => ({ metadata: { starter: 'sample' } }),
    upsert: async () => assert.fail('must not write'),
  };
  await assert.rejects(seedFixtures(client, fixtures), /--update/);
});
test('an uncertain write is not retried automatically', async () => {
  let calls = 0;
  const client = {
    get: async () => {
      throw new WhizError(404);
    },
    upsert: async () => {
      calls++;
      throw new Error('connection lost');
    },
  };
  await assert.rejects(seedFixtures(client, fixtures), /connection lost/);
  assert.equal(calls, 1);
});
