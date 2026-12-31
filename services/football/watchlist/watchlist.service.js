const { MatchWatchList } = require('../../../models/football/watchlist/event-watchlist.model');

const LOOKAHEAD_WINDOW_SECONDS = 60 * 60;
const START_LIVE_DELAY_SECONDS = 5 * 60;
const TERMINAL_STATUSES = new Set([
  'finished',
  'canceled',
  'cancelled',
  'postponed',
  'abandoned',
]);

async function syncEventWatchlist(document, now = Math.floor(Date.now() / 1000)) {
  const { match_id, startTimestamp, status_type } = document;
  const normalizedStatus = String(status_type || '').toLowerCase();
  const startsWithinWindow = startTimestamp !== null
    && startTimestamp - now <= LOOKAHEAD_WINDOW_SECONDS
    && startTimestamp - now >= -300;
  const shouldWatch = startsWithinWindow && !TERMINAL_STATUSES.has(normalizedStatus);

  if (!shouldWatch) {
    await MatchWatchList.updateOne(
      { match_id },
      { $set: { active: false, status_type } },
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
    { upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );

  return true;
}

module.exports = { syncEventWatchlist, TERMINAL_STATUSES };
