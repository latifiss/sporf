const test = require('node:test');
const assert = require('node:assert/strict');
const { mapWithConcurrency } = require('../utils/asyncPool');

test('mapWithConcurrency preserves input order', async () => {
  const result = await mapWithConcurrency([30, 10, 20], 3, async (value) => {
    await new Promise((resolve) => setTimeout(resolve, value));
    return value * 2;
  });
  assert.deepEqual(result, [60, 20, 40]);
});

test('mapWithConcurrency never exceeds the configured concurrency', async () => {
  let active = 0;
  let peak = 0;

  await mapWithConcurrency(Array.from({ length: 20 }, (_, index) => index), 4, async () => {
    active += 1;
    peak = Math.max(peak, active);
    await new Promise((resolve) => setTimeout(resolve, 2));
    active -= 1;
  });

  assert.equal(peak, 4);
});

test('mapWithConcurrency rejects invalid arguments', async () => {
  await assert.rejects(
    mapWithConcurrency('not-an-array', 2, async (value) => value),
    /items must be an array/
  );
  await assert.rejects(
    mapWithConcurrency([], 0, async (value) => value),
    /concurrency must be a positive integer/
  );
});

test('mapWithConcurrency propagates mapper errors', async () => {
  await assert.rejects(
    mapWithConcurrency([1, 2, 3], 2, async (value) => {
      if (value === 2) throw new Error('mapper failed');
      return value;
    }),
    /mapper failed/
  );
});
