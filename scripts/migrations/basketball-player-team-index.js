'use strict';

require('dotenv').config();
const mongoose = require('mongoose');

async function migrateBasketballPlayerTeamIndex() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required');

  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const existingCollection = await db.listCollections({ name: 'basketballplayers' }).toArray();
  if (!existingCollection.length) {
    console.info('basketballplayers collection does not exist yet; no index migration is needed.');
    return;
  }

  const collection = db.collection('basketballplayers');
  const indexes = await collection.indexes();
  const legacyUniqueTeamIndex = indexes.find((index) =>
    index.unique === true &&
    Object.keys(index.key || {}).length === 1 &&
    index.key.team_id === 1
  );

  if (legacyUniqueTeamIndex) {
    await collection.dropIndex(legacyUniqueTeamIndex.name);
    console.info('Dropped legacy unique team_id index:', legacyUniqueTeamIndex.name);
  } else {
    console.info('No legacy unique team_id index found.');
  }

  await collection.createIndex({ team_id: 1 }, { name: 'team_id_1' });
  console.info('Basketball player team_id index is now non-unique.');
}

migrateBasketballPlayerTeamIndex()
  .catch((error) => {
    console.error('Basketball player index migration failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });

module.exports = { migrateBasketballPlayerTeamIndex };
