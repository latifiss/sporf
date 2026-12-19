const cron = require('node-cron');
const matchesIndex = require('../../scripts/football/matches');
const { Match } = require('../../models/football/match.model');
const { MatchWatchList } = require('../../models/football/matchWatchList.model');
const { mapWithConcurrency } = require('../../utils/asyncPool');

const LOOKAHEAD_WINDOW_SECONDS = 60 * 60;
const START_LIVE_DELAY_SECONDS = 5 * 60;
const SCRAPER_CONCURRENCY = Math.max(1, Number(process.env.MATCH_SCRAPER_CONCURRENCY) || 3);
const MATCH_CONCURRENCY = Math.max(1, Number(process.env.MATCH_INGESTION_CONCURRENCY) || 8);
let runInProgress = false;

function normalizeMatch(raw) {
  const matchId = raw.match_id ?? raw.event_id ?? raw.api_event_id ?? null;
  if (matchId === null || matchId === undefined || String(matchId).trim() === '') return null;

  if (!raw.competition_name || !raw.home_team_name || !raw.away_team_name) {
    throw new TypeError(`Match ${matchId} is missing a required competition or team name`);
  }

  const startTimestamp = raw.startTimestamp == null ? null : Number(raw.startTimestamp);
  if (startTimestamp !== null && !Number.isFinite(startTimestamp)) {
    throw new TypeError(`Invalid startTimestamp for match ${matchId}`);
  }

  return {
    competition_name: raw.competition_name || '',
    competition_id: raw.competition_id ?? null,
    round: raw.round ?? '',
    status_code: raw.status_code ?? 0,
    status_description: raw.status_description || 'not_started',
    status_type: raw.status_type || raw.status || 'not_started',
    winner_code: raw.winner_code ?? raw.winnerCode ?? null,
    venue_name: raw.venue_name || '',
    venue_city: raw.venue_city || '',
    venue_country: raw.venue_country || '',
    home_team_name: raw.home_team_name || '',
    home_team_id: raw.home_team_id ?? null,
    away_team_name: raw.away_team_name || '',
    away_team_id: raw.away_team_id ?? null,
    homeScore_current: raw.homeScore_current ?? null,
    homeScore_period1: raw.homeScore_period1 ?? null,
    homeScore_period2: raw.homeScore_period2 ?? null,
    homeScore_period3: raw.homeScore_period3 ?? null,
    homeScore_period4: raw.homeScore_period4 ?? null,
    homeScore_penalties: raw.homeScore_penalties ?? null,
    homeScore_normaltime: raw.homeScore_normaltime ?? null,
    awayScore_current: raw.awayScore_current ?? null,
    awayScore_period1: raw.awayScore_period1 ?? null,
    awayScore_period2: raw.awayScore_period2 ?? null,
    awayScore_period3: raw.awayScore_period3 ?? null,
    awayScore_period4: raw.awayScore_period4 ?? null,
    awayScore_penalties: raw.awayScore_penalties ?? null,
    awayScore_normaltime: raw.awayScore_normaltime ?? null,
    currentPeriodStartTimestamp: raw.currentPeriodStartTimestamp ?? null,
    match_id: String(matchId),
    api_event_id: raw.api_event_id == null ? null : String(raw.api_event_id),
    startTimestamp,
    slug: raw.slug || '',
    finalResultOnly: raw.finalResultOnly === true,
    last_scraped_at: Math.floor(Date.now() / 1000),
  };
}

async function persistMatch(raw) {
  const document = normalizeMatch(raw);
  if (!document) return { skipped: true };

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
    result = await Match.updateOne({ match_id }, { $set: fields }, { runValidators: true });
  }

  const created = Boolean(result.upsertedCount || result.upsertedId);
  const now = Math.floor(Date.now() / 1000);
  const isStartingSoon = document.startTimestamp !== null
    && document.startTimestamp - now <= LOOKAHEAD_WINDOW_SECONDS
    && document.startTimestamp - now >= -300;
  const isPostponed = document.status_type === 'postponed';

  if (isStartingSoon && !isPostponed) {
    await MatchWatchList.updateOne(
      { match_id },
      {
        $set: {
          startTimestamp: document.startTimestamp,
          start_live_at: document.startTimestamp - (LOOKAHEAD_WINDOW_SECONDS - START_LIVE_DELAY_SECONDS),
          status_type: document.status_type,
          active: true,
        },
        $setOnInsert: { match_id },
      },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  } else {
    await MatchWatchList.updateOne(
      { match_id },
      { $set: { active: false, status_type: document.status_type } }
    );
  }

  return { created, watchlisted: isStartingSoon && !isPostponed };
}

async function runScrapersOnce() {
  if (runInProgress) {
    console.warn(JSON.stringify({ level: 'warn', event: 'matches_job_skipped_overlap' }));
    return;
  }

  runInProgress = true;
  const startedAt = Date.now();
  const totals = { scrapers: matchesIndex.length, received: 0, created: 0, updated: 0, skipped: 0, failed: 0 };

  try {
    await mapWithConcurrency(matchesIndex, SCRAPER_CONCURRENCY, async (scraper) => {
      let data;
      try {
        data = await scraper();
      } catch (error) {
        totals.failed += 1;
        console.error(JSON.stringify({ level: 'error', event: 'match_scraper_failed', message: error.message }));
        return;
      }

      if (!Array.isArray(data?.matches) || data.matches.length === 0) return;
      totals.received += data.matches.length;

      await mapWithConcurrency(data.matches, MATCH_CONCURRENCY, async (raw) => {
        try {
          const result = await persistMatch(raw);
          if (result.skipped) totals.skipped += 1;
          else if (result.created) totals.created += 1;
          else totals.updated += 1;
        } catch (error) {
          totals.failed += 1;
          console.error(JSON.stringify({
            level: 'error',
            event: 'match_persist_failed',
            matchId: raw?.match_id ?? raw?.event_id ?? null,
            message: error.message,
          }));
        }
      });
    });

    console.info(JSON.stringify({
      level: 'info',
      event: 'matches_ingestion_completed',
      ...totals,
      durationMs: Date.now() - startedAt,
    }));
  } finally {
    runInProgress = false;
  }
}

cron.schedule('*/15 * * * *', () => {
  runScrapersOnce().catch((error) => {
    console.error(JSON.stringify({ level: 'error', event: 'matches_job_failed', message: error.message }));
  });
}, { noOverlap: true });

console.info('Matches ingestion scheduled every 15 minutes.');
runScrapersOnce().catch((error) => {
  console.error(JSON.stringify({ level: 'error', event: 'matches_initial_run_failed', message: error.message }));
});

module.exports = { runScrapersOnce, normalizeMatch, persistMatch };
