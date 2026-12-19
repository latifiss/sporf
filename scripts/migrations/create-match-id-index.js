/**
 * Safely create the unique match_id index after checking existing data.
 *
 * This migration never deletes or merges records automatically. If duplicates
 * exist, it prints a bounded report and exits non-zero so an operator can
 * review and reconcile the affected records before rerunning it.
 */
require('dotenv').config();
const mongoose = require('mongoose');

const COLLECTION = process.env.MATCH_COLLECTION || 'matches';
const INDEX_NAME = 'uniq_match_id';

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.MONGODB_DATABASE || 'sport',
    serverSelectionTimeoutMS: 10000,
  });

  const collection = mongoose.connection.collection(COLLECTION);
  const duplicates = await collection.aggregate([
    { $match: { match_id: { $type: 'string', $ne: '' } } },
    { $group: { _id: '$match_id', count: { $sum: 1 }, ids: { $push: '$_id' } } },
    { $match: { count: { $gt: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 100 },
  ], { allowDiskUse: true }).toArray();

  if (duplicates.length) {
    console.error(JSON.stringify({
      event: 'match_id_duplicates_found',
      collection: COLLECTION,
      groups: duplicates.length,
      samples: duplicates.map(({ _id, count, ids }) => ({
        match_id: _id,
        count,
        document_ids: ids.map(String),
      })),
      action: 'Resolve duplicates manually, then rerun this migration.',
    }, null, 2));
    process.exitCode = 1;
    return;
  }

  await collection.createIndex(
    { match_id: 1 },
    {
      name: INDEX_NAME,
      unique: true,
      partialFilterExpression: { match_id: { $type: 'string', $ne: '' } },
    }
  );

  console.info(JSON.stringify({
    event: 'match_id_unique_index_created',
    collection: COLLECTION,
    index: INDEX_NAME,
  }));
}

main()
  .catch((error) => {
    console.error('Match index migration failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
