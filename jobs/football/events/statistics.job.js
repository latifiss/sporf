// jobs/statistics.job.js
const cron = require('node-cron');
const axios = require('axios');
const { matchStats } = require('../../../models/football/stats.model');
const {
  MatchWatchList,
} = require('../../../models/football/events/eventWatchList.model');
const { Match } = require('../../../models/football/events/event.model');

const POLL_INTERVAL_CRON = '* * * * *'; // every minute
const NOW = () => Math.floor(Date.now() / 1000);

// --- Key mapping from API fields to DB fields ---
const keyMap = {
  ball_possession: 'possession',
  shots: 'total_shots',
  shots_on_target: 'shots_on_target',
  shots_off_target: 'shots_off_target',
  passes: 'passes',
  fouls: 'fouls',
  yellow_cards: 'yellow_cards',
  red_cards: 'red_cards',
  offsides: 'offsides',
  corner_kicks: 'corners',
};

// --- Normalize API stats into DB format ---
function normalizeStats(apiResponse, matchId) {
  if (!apiResponse?.data?.statistics) return null;

  const allPeriod = apiResponse.data.statistics.find((p) => p.period === 'ALL');
  if (!allPeriod) return null;

  const defaultStats = {
    possession: null,
    total_shots: null,
    shots_on_target: null,
    shots_off_target: null,
    passes: null,
    fouls: null,
    yellow_cards: null,
    red_cards: null,
    offsides: null,
    corners: null,
  };

  const foundStats = {};

  allPeriod.groups.forEach((group) => {
    group.statisticsItems.forEach((item) => {
      const key = keyMap[item.fields];
      if (key) {
        foundStats[key] = {
          home_team_value: Number(item.homeValue ?? 0),
          away_team_value: Number(item.awayValue ?? 0),
        };
      }
    });
  });

  return { match_id: matchId, ...defaultStats, ...foundStats };
}

// --- Fetch + save stats for one match ---
async function fetchAndSaveStatistics(match) {
  try {
    const url = `https://api.uniscore.cc/api/v1/football/event/${encodeURIComponent(
      match.match_id
    )}/home/${match.home_team_id}/away/${match.away_team_id}/statistics`;

    const res = await axios.get(url, { timeout: 10_000 });
    const formatted = normalizeStats(res.data, match.match_id);
    if (!formatted) return;

    await matchStats.findOneAndUpdate(
      { match_id: match.match_id },
      { $set: formatted },
      { upsert: true, new: true }
    );

    console.log(`📊 Stats updated for match ${match.match_id}`);
  } catch (err) {
    console.error(
      `❌ Error fetching stats for match ${match.match_id}:`,
      err.message
    );
  }
}

// --- Main polling job ---
async function pollStatisticsOnce() {
  const now = NOW();
  try {
    const watchListMatches = await MatchWatchList.find({
      active: true,
      startTimestamp: { $lte: now + 300 },
    });

    if (watchListMatches.length === 0) {
      console.log('No watchlist matches for statistics.');
      return;
    }

    console.log(
      `🔁 Polling statistics for ${watchListMatches.length} matches...`
    );

    await Promise.all(
      watchListMatches.map(async (watch) => {
        const existingMatch = await Match.findOne({ match_id: watch.match_id });
        if (!existingMatch) return;

        await fetchAndSaveStatistics(existingMatch);

        if (existingMatch.status_type === 'finished') {
          await MatchWatchList.findOneAndUpdate(
            { match_id: watch.match_id },
            { active: false }
          );
          console.log(
            `🏁 Match ${watch.match_id} finished — removed from statistics watchlist.`
          );
        }
      })
    );

    console.log('✅ Statistics poll cycle complete.');
  } catch (err) {
    console.error('❌ pollStatisticsOnce error:', err.message);
  }
}

// --- Schedule every minute ---
cron.schedule(POLL_INTERVAL_CRON, pollStatisticsOnce);
console.log('⏳ Statistics job scheduled to run every minute.');

pollStatisticsOnce().catch((e) =>
  console.error('Startup statistics poll error:', e.message)
);

module.exports = { pollStatisticsOnce };
