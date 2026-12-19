const { Match } = require('../../../models/football/match.model');
const { MatchWatchList } = require('../../../models/football/matchWatchList.model');
const { normalizeMatch } = require('./matchNormalizer');

const LOOKAHEAD_WINDOW_SECONDS = 60 * 60;
const START_LIVE_DELAY_SECONDS = 5 * 60;
const TERMINAL_STATUSES = new Set([
  'finished', 'canceled', 'cancelled', 'postponed', 'abandoned',
]);

async function upsertMatch(document) {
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

async function syncMatchWatchlist(document, now = Math.floor(Date.now() / 1000)) {
  const { match_id, startTimestamp, status_type } = document;
  const normalizedStatus = String(status_type || '').toLowerCase();
  const startsWithinWindow = startTimestamp !== null
    && startTimestamp - now <= LOOKAHEAD_WINDOW_SECONDS
    && startTimestamp - now >= -300;
  const shouldWatch = startsWithinWindow && !TERMINAL_STATUSES.has(normalizedStatus);

  if (!shouldWatch) {
    await MatchWatchList.updateOne(
      { match_id },
      { $set: { active: false, status_type } }
    );
    return false;
  }

  await MatchWatchList.updateOne(
    { match_id },
    {
      $set: {
        startTimestamp,
        start_live_at: startTimestamp - (LOOKAHEAD_WINDOW_SECONDS - START_LIVE_DELAY_SECONDS),
        status_type,
        active: true,
      },
      $setOnInsert: { match_id },
    },
    { upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  return true;
}

async function ingestMatch(raw) {
  const document = normalizeMatch(raw);
  if (!document) return { skipped: true, created: false, watchlisted: false };

  const { created } = await upsertMatch(document);
  const watchlisted = await syncMatchWatchlist(document);

  return { skipped: false, created, watchlisted, match_id: document.match_id };
}

module.exports = {
  ingestMatch,
  normalizeMatch,
  upsertMatch,
  syncMatchWatchlist,
  TERMINAL_STATUSES,
};
