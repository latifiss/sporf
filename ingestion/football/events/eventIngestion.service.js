const { Match } = require('../../../models/football/events/event.model');
const { EventWatchList } = require('../../../models/football/events/eventWatchList.model');
const { normalizeEvent } = require('./eventNormalizer');

const LOOKAHEAD_WINDOW_SECONDS = 60 * 60;
const START_LIVE_DELAY_SECONDS = 5 * 60;
const TERMINAL_STATUSES = new Set([
  'finished', 'canceled', 'cancelled', 'postponed', 'abandoned',
]);

async function upsertEvent(document) {
  const { event_id, ...fields } = document;
  let result;

  try {
    result = await Match.updateOne(
      { event_id },
      { $set: fields, $setOnInsert: { event_id } },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    result = await Match.updateOne(
      { event_id },
      { $set: fields },
      { runValidators: true }
    );
  }

  return { created: Boolean(result.upsertedCount || result.upsertedId) };
}

async function syncEventWatchlist(document, now = Math.floor(Date.now() / 1000)) {
  const { event_id, startTimestamp, status_type } = document;
  const normalizedStatus = String(status_type || '').toLowerCase();
  const startsWithinWindow = startTimestamp !== null
    && startTimestamp - now <= LOOKAHEAD_WINDOW_SECONDS
    && startTimestamp - now >= -300;
  const shouldWatch = startsWithinWindow && !TERMINAL_STATUSES.has(normalizedStatus);

  if (!shouldWatch) {
    await EventWatchList.updateOne(
      { event_id },
      { $set: { active: false, status_type } }
    );
    return false;
  }

  await EventWatchList.updateOne(
    { event_id },
    {
      $set: {
        startTimestamp,
        start_live_at: startTimestamp - (LOOKAHEAD_WINDOW_SECONDS - START_LIVE_DELAY_SECONDS),
        status_type,
        active: true,
      },
      $setOnInsert: { event_id },
    },
    { upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  return true;
}

async function ingestEvent(raw) {
  const document = normalizeEvent(raw);
  if (!document) return { skipped: true, created: false, watchlisted: false };

  const { created } = await upsertEvent(document);
  const watchlisted = await syncEventWatchlist(document);

  return { skipped: false, created, watchlisted, event_id: document.event_id };
}

module.exports = {
  ingestEvent,
  normalizeEvent,
  upsertEvent,
  syncEventWatchlist,
  TERMINAL_STATUSES,
};
