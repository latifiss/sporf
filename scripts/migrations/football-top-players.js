require('dotenv').config();
const mongoose = require('mongoose');

function playerEntry(player, side) {
  const value = player.value;
  return {
    player: {
      id: String(player.player?.id || ''),
      name: player.player?.name || '',
      slug: player.player?.slug || '',
    },
    rank: null,
    value: value ?? null,
    stats: [
      { key: 'goals', label: 'Goals', value: Number(player.goals || 0) },
      { key: 'assists', label: 'Assists', value: Number(player.assists || 0) },
      ...(value == null ? [] : [{ key: 'rating', label: 'Rating', value }]),
    ],
    metadata: { legacy_side: side, legacy_label: player.label || '' },
  };
}

async function mergeCategory(collection, matchId, category) {
  const existing = await collection.findOne({ match_id: matchId });
  if (!existing) {
    await collection.insertOne({ match_id: matchId, categories: [category], createdAt: new Date(), updatedAt: new Date() });
    return 'inserted';
  }

  const categories = Array.isArray(existing.categories) ? existing.categories : [];
  const index = categories.findIndex((item) => item.category === category.category && item.metric === category.metric);
  if (index >= 0) categories[index] = category;
  else categories.push(category);

  await collection.updateOne(
    { _id: existing._id },
    { $set: { categories, updatedAt: new Date() } },
  );
  return 'merged';
}

async function migrateFootballTopPlayers() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
  await mongoose.connect(process.env.MONGODB_URI);

  const db = mongoose.connection.db;
  const target = db.collection('topplayers');
  const legacyBest = db.collection('bestplayers');
  const legacyPotm = db.collection('playerofthematches');
  const counts = { bestPlayersScanned: 0, potmScanned: 0, inserted: 0, merged: 0, skipped: 0 };

  for await (const document of legacyBest.find({})) {
    counts.bestPlayersScanned += 1;
    if (!document.match_id) { counts.skipped += 1; continue; }

    const players = [
      ...(document.bestHomeTeamPlayers || []).map((player) => playerEntry(player, 'home')),
      ...(document.bestAwayTeamPlayers || []).map((player) => playerEntry(player, 'away')),
    ].filter((entry) => entry.player.id && entry.player.name);

    if (players.length) {
      const result = await mergeCategory(target, String(document.match_id), {
        category: 'overall_performance',
        metric: 'overall',
        label: 'Top Player Performances',
        direction: 'desc',
        players,
        metadata: { migrated_from: 'bestplayers' },
      });
      counts[result] += 1;
    }

    if (document.mvp) {
      const result = await mergeCategory(target, String(document.match_id), {
        category: 'player_of_the_match',
        metric: 'recognition',
        label: 'Player of the Match',
        direction: 'desc',
        players: [],
        metadata: { legacy_mvp: document.mvp, migrated_from: 'bestplayers' },
      });
      counts[result] += 1;
    }
  }

  for await (const document of legacyPotm.find({})) {
    counts.potmScanned += 1;
    if (!document.match_id || !document.player?.id || !document.player?.name) {
      counts.skipped += 1;
      continue;
    }

    const result = await mergeCategory(target, String(document.match_id), {
      category: 'player_of_the_match',
      metric: 'recognition',
      label: 'Player of the Match',
      direction: 'desc',
      players: [{
        player: {
          id: String(document.player.id),
          name: document.player.name,
          slug: document.player.slug || '',
          competitor_id: document.competitor_id ? String(document.competitor_id) : null,
        },
        team_id: document.competitor_id ? String(document.competitor_id) : null,
        value: document.value ?? null,
        stats: [
          { key: 'goals', label: 'Goals', value: Number(document.goals || 0) },
          { key: 'assists', label: 'Assists', value: Number(document.assists || 0) },
          ...(document.value == null ? [] : [{ key: 'rating', label: 'Rating', value: document.value }]),
        ],
      }],
      metadata: { migrated_from: 'playerofthematches' },
    });
    counts[result] += 1;
  }

  console.info(JSON.stringify({
    event: 'football_top_players_migration_complete',
    ...counts,
    legacyCollectionsRetained: ['bestplayers', 'playerofthematches'],
    targetCollection: 'topplayers',
  }, null, 2));
}

migrateFootballTopPlayers()
  .catch((error) => {
    console.error('Football top-player migration failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });

module.exports = { migrateFootballTopPlayers };
