const cron = require('node-cron');
const matchesIndex = require('../../../scripts/football/matches');
const { mapWithConcurrency } = require('../../../utils/asyncPool');
const { ingestMatch } = require('../ingestion/matchIngestion.service');

const SCRAPER_CONCURRENCY = Math.max(1, Math.min(Number(process.env.MATCH_SCRAPER_CONCURRENCY) || 3, 20));
const MATCH_CONCURRENCY = Math.max(1, Math.min(Number(process.env.MATCH_INGESTION_CONCURRENCY) || 8, 50));
let runInProgress = false;

async function runScrapersOnce() {
  if (runInProgress) return;
  runInProgress = true;
  const startedAt = Date.now();
  const totals = { scrapers: matchesIndex.length, received: 0, created: 0, updated: 0, skipped: 0, failed: 0 };
  try {
    await mapWithConcurrency(matchesIndex, SCRAPER_CONCURRENCY, async (scraper) => {
      let data;
      try { data = await scraper(); }
      catch (error) {
        totals.failed += 1;
        console.error(JSON.stringify({ level: 'error', event: 'football_match_scraper_failed', message: error.message }));
        return;
      }
      if (!Array.isArray(data?.matches) || !data.matches.length) return;
      totals.received += data.matches.length;
      await mapWithConcurrency(data.matches, MATCH_CONCURRENCY, async (raw) => {
        try {
          const result = await ingestMatch(raw);
          if (result.skipped) totals.skipped += 1;
          else if (result.created) totals.created += 1;
          else totals.updated += 1;
        } catch (error) {
          totals.failed += 1;
          console.error(JSON.stringify({ level: 'error', event: 'football_match_persist_failed', matchId: raw?.match_id ?? raw?.event_id ?? null, message: error.message }));
        }
      });
    });
    console.info(JSON.stringify({ level: 'info', event: 'football_matches_ingestion_completed', ...totals, durationMs: Date.now() - startedAt }));
  } finally { runInProgress = false; }
}

cron.schedule('*/15 * * * *', () => {
  runScrapersOnce().catch((error) => console.error(JSON.stringify({ level: 'error', event: 'football_matches_job_failed', message: error.message })));
}, { noOverlap: true });
console.info('Football matches ingestion scheduled every 15 minutes.');
runScrapersOnce().catch((error) => console.error(JSON.stringify({ level: 'error', event: 'football_matches_initial_run_failed', message: error.message })));
module.exports = { runScrapersOnce };
