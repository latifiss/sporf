require('dotenv').config();
const mongoose = require('mongoose');

const STAT_KEYS = [
  'possession',
  'total_shots',
  'shots_on_target',
  'shots_off_target',
  'passes',
  'fouls',
  'yellow_cards',
  'red_cards',
  'offsides',
  'corners',
];

function mapLegacyTeamStats(document, side) {
  const suffix = side === 'home' ? 'home_team_value' : 'away_team_value';
  const existing = document[side === 'home' ? 'home_team' : 'away_team'] || {};
  const mapped = {
    team_id: existing.team_id ?? null,
    team_name: existing.team_name ?? '',
  };

  for (const key of STAT_KEYS) {
    mapped[key] = Number(
      document[key]?.[suffix] ?? existing[key] ?? 0,
    );
  }

  return mapped;
}

async function migrateFootballEventStatistics() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required');

  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const legacyCollection = db.collection('matchstats');
  const targetCollection = db.collection('matchstatistics');

  let scanned = 0;
  let inserted = 0;
  let enriched = 0;
  let skipped = 0;

  for await (const legacy of legacyCollection.find({})) {
    scanned += 1;
    if (!legacy.match_id) {
      skipped += 1;
      continue;
    }

    const home_team = mapLegacyTeamStats(legacy, 'home');
    const away_team = mapLegacyTeamStats(legacy, 'away');
    const existing = await targetCollection.findOne({ match_id: legacy.match_id });

    if (!existing) {
      await targetCollection.insertOne({
        match_id: legacy.match_id,
        statistics: [],
        home_team,
        away_team,
        createdAt: legacy.createdAt || new Date(),
        updatedAt: new Date(),
      });
      inserted += 1;
      continue;
    }

    const update = {};
    if (!existing.home_team) update.home_team = home_team;
    if (!existing.away_team) update.away_team = away_team;

    if (Object.keys(update).length) {
      await targetCollection.updateOne(
        { _id: existing._id },
        { $set: { ...update, updatedAt: new Date() } },
      );
      enriched += 1;
    } else {
      skipped += 1;
    }
  }

  console.info(JSON.stringify({
    event: 'football_event_statistics_migration_complete',
    scanned,
    inserted,
    enriched,
    skipped,
    legacyCollection: 'matchstats',
    targetCollection: 'matchstatistics',
  }, null, 2));
}

migrateFootballEventStatistics()
  .catch((error) => {
    console.error('Football event statistics migration failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });

module.exports = { migrateFootballEventStatistics };
