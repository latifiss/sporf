/**
 * Run an async mapper over an array with a fixed concurrency ceiling.
 * Results retain input order; a rejected task rejects the whole operation.
 */
async function mapWithConcurrency(items, concurrency, mapper) {
  if (!Array.isArray(items)) throw new TypeError('items must be an array');
  if (typeof mapper !== 'function') throw new TypeError('mapper must be a function');

  const limit = Number(concurrency);
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError('concurrency must be a positive integer');
  }

  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (true) {
      const index = nextIndex++;
      if (index >= items.length) return;
      results[index] = await mapper(items[index], index);
    }
  }

  const workerCount = Math.min(limit, items.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

module.exports = { mapWithConcurrency };
