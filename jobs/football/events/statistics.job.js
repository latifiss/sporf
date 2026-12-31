// jobs/statistics.job.js
const cron = require('node-cron');
const axios = require('axios');
const { matchStats } = require('../../../models/football/events/statistics.model');
const {
  MatchWatchList,
} = require('../../../models/football/watchlist/event-watchlist.model');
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
function normalizeStats(apiResponse, match) {
  if (!apiResponse?.data?.statistics) return null;
  const allPeriod = apiResponse.data.statistics.find((period) => period.period === 'ALL');
  if (!allPeriod) return null;

  const home = {
    team_id: match.home_team_id,
    team_name: match.home_team_name,
    possession: 0, total_shots: 0, shots_on_target: 0, shots_off_target: 0,
    passes: 0, fouls: 0, yellow_cards: 0, red_cards: 0, offsides: 0, corners: 0,
  };
  const away = {
    team_id: match.away_team_id,
    team_name: match.away_team_name,
    possession: 0, total_shots: 0, shots_on_target: 0, shots_off_target: 0,
    passes: 0, fouls: 0, yellow_cards: 0, red_cards: 0, offsides: 0, corners: 0,
  };

  allPeriod.groups.forEach((group) => {
    group.statisticsItems.forEach((item) => {
      const key = keyMap[item.fields];
      if (!key) return;
      home[key] = Number(item.homeValue ?? 0);
      away[key] = Number(item.awayValue ?? 0);
    });
  });

  return { match_id: match.match_id, home_team: home, away_team: away };
}

// --- Fetch + save stats for one match ---
async function fetchAndSaveStatistics(match) {
  try {
    const url = `https://api.uniscore.cc/api/v1/football/event/${encodeURIComponent(
      match.match_id
    )}/home/${match.home_team_id}/away/${match.away_team_id}/statistics`;

    const res = await axios.get(url, { timeout: 10_000 });
    const formatted = normalizeStats(res.data, match);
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
