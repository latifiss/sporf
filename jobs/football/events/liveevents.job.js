const cron = require('node-cron');
const axios = require('axios');
const { Match } = require('../../../models/football/events/event.model');
const { MatchWatchList } = require('../../../models/football/watchlist/event-watchlist.model');
const { mapWithConcurrency } = require('../../../utils/asyncPool');
const { mapEventToMatch } = require('../../../providers/football/uniscore/event.mapper');
const { TERMINAL_STATUSES } = require('../../../ingestion/football/events/eventIngestion.service');

const POLL_CONCURRENCY = Math.max(1, Math.min(Number(process.env.LIVE_MATCH_POLL_CONCURRENCY) || 5, 20));
const REQUEST_TIMEOUT_MS = Math.max(1000, Number(process.env.LIVE_MATCH_REQUEST_TIMEOUT_MS) || 10000);
const NOW = () => Math.floor(Date.now() / 1000);
let pollInProgress = false;

function retryable(error) { return !error.response || error.response.status === 429 || error.response.status >= 500; }
function delayFor(error, attempt) {
  const retryAfter = Number(error.response?.headers?.['retry-after']);
  return Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, 5000) : Math.min(250 * (2 ** attempt), 2000);
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchEventWithRetry(matchId) {
  const url = 'https://api.uniscore.cc/api/v1/football/event/' + encodeURIComponent(matchId);
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await axios.get(url, { timeout: REQUEST_TIMEOUT_MS });
      return response.data?.data?.event ?? null;
    } catch (error) {
      if (attempt === 2 || !retryable(error)) throw error;
      await sleep(delayFor(error, attempt));
    }
  }
  return null;
}

async function pollOneMatch(watch) {
  const existing = await Match.findOne({ match_id: watch.match_id }).lean();
  if (!existing?.match_id) {
    await MatchWatchList.updateOne({ match_id: watch.match_id }, { $set: { active: false } });
    return { status: 'missing_match' };
  }
  const event = await fetchEventWithRetry(existing.match_id);
  if (!event) return { status: 'empty_provider_response' };
  const update = mapEventToMatch(event, existing);
  await Match.updateOne({ match_id: existing.match_id }, { $set: update }, { runValidators: true });
  const terminal = TERMINAL_STATUSES.has(String(update.status_type).toLowerCase());
  if (terminal) await MatchWatchList.updateOne({ match_id: watch.match_id }, { $set: { active: false, status_type: update.status_type } });
  return { status: terminal ? 'completed' : 'updated' };
}

async function pollLiveMatchesOnce() {
  if (pollInProgress) return;
  pollInProgress = true;
  const startedAt = Date.now();
  const totals = { selected: 0, updated: 0, completed: 0, skipped: 0, failed: 0 };
  try {
    const watches = await MatchWatchList.find({ active: true, startTimestamp: { $lte: NOW() + 300 } }).lean();
    totals.selected = watches.length;
    await mapWithConcurrency(watches, POLL_CONCURRENCY, async (watch) => {
      try {
        const result = await pollOneMatch(watch);
        if (result.status === 'updated') totals.updated += 1;
        else if (result.status === 'completed') totals.completed += 1;
        else totals.skipped += 1;
      } catch (error) {
        totals.failed += 1;
        console.error(JSON.stringify({ level: 'error', event: 'football_live_match_poll_failed', matchId: watch.match_id, status: error.response?.status ?? null, message: error.message }));
      }
    });
    console.info(JSON.stringify({ level: 'info', event: 'football_live_poll_completed', ...totals, durationMs: Date.now() - startedAt }));
  } catch (error) {
    console.error(JSON.stringify({ level: 'error', event: 'football_live_poll_cycle_failed', message: error.message }));
  } finally { pollInProgress = false; }
}

cron.schedule('* * * * *', () => {
  pollLiveMatchesOnce().catch((error) => console.error(JSON.stringify({ level: 'error', event: 'football_live_poll_unhandled', message: error.message })));
}, { noOverlap: true });
console.info('Football live-match polling scheduled every minute.');
pollLiveMatchesOnce();
module.exports = { pollLiveMatchesOnce, pollOneMatch, fetchEventWithRetry };
