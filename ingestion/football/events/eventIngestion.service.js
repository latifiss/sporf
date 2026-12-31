const { Match } = require('../../../models/football/events/event.model');
const { syncEventWatchlist } = require('../../../services/football/watchlist/watchlist.service');
const { normalizeEvent } = require('./eventNormalizer');

async function upsertEvent(document) {
  const { match_id, ...fields } = document;
  let result;

  try {
    result = await Match.updateOne(
      { match_id },
      { $set: fields, $setOnInsert: { match_id } },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    result = await Match.updateOne(
      { match_id },
      { $set: fields },
      { runValidators: true }
    );
  }

  return { created: Boolean(result.upsertedCount || result.upsertedId) };
}

async function ingestEvent(raw) {
  const document = normalizeEvent(raw);
  if (!document) return { skipped: true, created: false, watchlisted: false };

  const { created } = await upsertEvent(document);
  const watchlisted = await syncEventWatchlist(document);

  return { skipped: false, created, watchlisted, match_id: document.match_id };
}

module.exports = {
  ingestEvent,
  normalizeEvent,
  upsertEvent,
};
