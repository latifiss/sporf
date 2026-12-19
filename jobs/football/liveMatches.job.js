const cron = require('node-cron');
const axios = require('axios');
const { Match } = require('../../models/football/match.model');
const { MatchWatchList } = require('../../models/football/matchWatchList.model');
const { mapWithConcurrency } = require('../../utils/asyncPool');

const POLL_INTERVAL_CRON = '* * * * *';
const POLL_CONCURRENCY = Math.max(1, Math.min(Number(process.env.LIVE_MATCH_POLL_CONCURRENCY) || 5, 20));
const REQUEST_TIMEOUT_MS = Number(process.env.LIVE_MATCH_REQUEST_TIMEOUT_MS) || 10000;
const MAX_REQUEST_ATTEMPTS = 3;
const TERMINAL_STATUSES = new Set(['finished', 'canceled', 'cancelled', 'postponed', 'abandoned']);
const NOW = () => Math.floor(Date.now() / 1000);
let pollInProgress = false;

const { mapEventToMatch } = require('../../utils/football/mapEventToMatch');

function isRetryableRequestError(error) {
  if (!error.response) return true;
  return error.response.status === 429 || error.response.status >= 500;
}

function retryDelayMs(error, attempt) {
  const retryAfter = Number(error.response?.headers?.['retry-after']);
  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    return Math.min(retryAfter * 1000, 5000);
  }
  return Math.min(250 * (2 ** attempt), 2000);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchEventWithRetry(matchId) {
  const url = `https://api.uniscore.cc/api/v1/football/event/${encodeURIComponent(matchId)}`;

  for (let attempt = 0; attempt < MAX_REQUEST_ATTEMPTS; attempt += 1) {
    try {
      const response = await axios.get(url, { timeout: REQUEST_TIMEOUT_MS });
      return response.data?.data?.event ?? null;
    } catch (error) {
      const finalAttempt = attempt === MAX_REQUEST_ATTEMPTS - 1;
      if (finalAttempt || !isRetryableRequestError(error)) throw error;
      await sleep(retryDelayMs(error, attempt));
    }
  }

  return null;
}

async function pollOneMatch(watch) {
  const existingMatch = await Match.findOne({ match_id: watch.match_id }).lean();
  if (!existingMatch?.match_id) {
    await MatchWatchList.updateOne(
      { match_id: watch.match_id },
      { $set: { active: false } }
    );
    return { status: 'missing_match', matchId: watch.match_id };
  }

  const event = await fetchEventWithRetry(existingMatch.match_id);
  if (!event) return { status: 'empty_provider_response', matchId: watch.match_id };

  const updateDoc = mapEventToMatch(event, existingMatch);
  await Match.updateOne(
    { match_id: existingMatch.match_id },
    { $set: updateDoc },
    { runValidators: true }
  );

  const terminal = TERMINAL_STATUSES.has(String(updateDoc.status_type).toLowerCase());
  if (terminal) {
    await MatchWatchList.updateOne(
      { match_id: watch.match_id },
      { $set: { active: false, status_type: updateDoc.status_type } }
    );
  }

  return {
    status: terminal ? 'completed' : 'updated',
    matchId: watch.match_id,
  };
}

async function pollLiveMatchesOnce() {
  if (pollInProgress) {
    console.warn(JSON.stringify({ level: 'warn', event: 'live_match_poll_skipped_overlap' }));
    return;
  }

  pollInProgress = true;
  const startedAt = Date.now();
  const totals = { selected: 0, updated: 0, completed: 0, skipped: 0, failed: 0 };

  try {
    const watchListMatches = await MatchWatchList.find({
      active: true,
      startTimestamp: { $lte: NOW() + 300 },
    }).lean();

    totals.selected = watchListMatches.length;
    await mapWithConcurrency(watchListMatches, POLL_CONCURRENCY, async (watch) => {
      try {
        const result = await pollOneMatch(watch);
        if (result.status === 'updated') totals.updated += 1;
        else if (result.status === 'completed') totals.completed += 1;
        else totals.skipped += 1;
      } catch (error) {
        totals.failed += 1;
        console.error(JSON.stringify({
          level: 'error',
          event: 'live_match_poll_failed',
          matchId: watch.match_id,
          status: error.response?.status ?? null,
          message: error.message,
        }));
      }
    });

    console.info(JSON.stringify({
      level: 'info',
      event: 'live_match_poll_completed',
      ...totals,
      durationMs: Date.now() - startedAt,
    }));
  } catch (error) {
    console.error(JSON.stringify({
      level: 'error',
      event: 'live_match_poll_cycle_failed',
      message: error.message,
    }));
  } finally {
    pollInProgress = false;
  }
}

cron.schedule(POLL_INTERVAL_CRON, () => {
  pollLiveMatchesOnce().catch((error) => {
    console.error(JSON.stringify({ level: 'error', event: 'live_match_poll_unhandled', message: error.message }));
  });
}, { noOverlap: true });

console.info('Live matches job scheduled every minute.');
pollLiveMatchesOnce();

module.exports = {
  pollLiveMatchesOnce,
  pollOneMatch,
  mapEventToMatch,
  fetchEventWithRetry,
};
