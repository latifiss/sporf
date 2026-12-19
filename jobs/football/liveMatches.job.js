const cron = require('node-cron');
const axios = require('axios');
const { Match } = require('../../models/football/match.model');
const {
  MatchWatchList,
} = require('../../models/football/matchWatchList.model');

const POLL_INTERVAL_CRON = '* * * * *';
const NOW = () => Math.floor(Date.now() / 1000);

function mapEventToMatch(event, existing) {
  const startTs = event.startTimestamp
    ? Number(event.startTimestamp)
    : existing?.startTimestamp ?? null;

  return {
    competition_name:
      event.tournament?.name ??
      event.tournament?.uniqueTournament?.name ??
      existing?.competition_name ??
      '',
    competition_id: existing?.competition_id ?? null,
    round: event.roundInfo?.round?.toString() ?? existing?.round ?? '',
    status_code: event.status?.code ?? existing?.status_code ?? 0,
    status_description:
      event.status?.description ??
      existing?.status_description ??
      'not_started',
    status_type: event.status?.type ?? existing?.status_type ?? 'not_started',
    winner_code:
      event.roundInfo?.winnerCode ??
      event.winnerCode ??
      existing?.winner_code ??
      null,
    venue_name: event.venue?.stadium?.name ?? existing?.venue_name ?? '',
    venue_city: event.venue?.city?.name ?? existing?.venue_city ?? '',
    venue_country: event.venue?.country?.name ?? existing?.venue_country ?? '',
    home_team_name: event.homeTeam?.name ?? existing?.home_team_name ?? '',
    away_team_name: event.awayTeam?.name ?? existing?.away_team_name ?? '',
    home_team_id: existing?.home_team_id ?? null,
    away_team_id: existing?.away_team_id ?? null,
    homeScore_current:
      event.homeScore?.current ?? existing?.homeScore_current ?? null,
    homeScore_period1:
      event.homeScore?.period1 ?? existing?.homeScore_period1 ?? null,
    homeScore_period2:
      event.homeScore?.period2 ?? existing?.homeScore_period2 ?? null,
    homeScore_period3:
      event.homeScore?.period3 ?? existing?.homeScore_period3 ?? null,
    homeScore_period4:
      event.homeScore?.period4 ?? existing?.homeScore_period4 ?? null,
    homeScore_penalties:
      event.homeScore?.penalty_score ?? existing?.homeScore_penalties ?? null,
    homeScore_normaltime:
      event.homeScore?.ft_score_only ?? existing?.homeScore_normaltime ?? null,
    awayScore_current:
      event.awayScore?.current ?? existing?.awayScore_current ?? null,
    awayScore_period1:
      event.awayScore?.period1 ?? existing?.awayScore_period1 ?? null,
    awayScore_period2:
      event.awayScore?.period2 ?? existing?.awayScore_period2 ?? null,
    awayScore_period3:
      event.awayScore?.period3 ?? existing?.awayScore_period3 ?? null,
    awayScore_period4:
      event.awayScore?.period4 ?? existing?.awayScore_period4 ?? null,
    awayScore_penalties:
      event.awayScore?.penalty_score ?? existing?.awayScore_penalties ?? null,
    awayScore_normaltime:
      event.awayScore?.ft_score_only ?? existing?.awayScore_normaltime ?? null,
    currentPeriodStartTimestamp:
      event.time?.currentPeriodStartTimestamp ??
      existing?.currentPeriodStartTimestamp ??
      null,
    match_id: existing?.match_id,
    api_event_id: event.id ?? existing?.api_event_id ?? null,
    startTimestamp: startTs,
    slug: event.slug ?? existing?.slug ?? '',
    finalResultOnly: event.lineup === 0 ? false : true,
    last_live_scraped_at: NOW(),
  };
}

async function pollLiveMatchesOnce() {
  const now = NOW();
  try {
    const watchListMatches = await MatchWatchList.find({
      active: true,
      startTimestamp: { $lte: now + 300 },
    });

    if (watchListMatches.length === 0) return;

    console.log(`🔁 Polling ${watchListMatches.length} live matches...`);

    await Promise.all(
      watchListMatches.map(async (watch) => {
        const existingMatch = await Match.findOne({ match_id: watch.match_id });
        if (!existingMatch) return;

        const matchId = existingMatch.match_id;
        if (!matchId) return;

        try {
          const url = `https://api.uniscore.cc/api/v1/football/event/${encodeURIComponent(
            matchId
          )}`;
          const res = await axios.get(url, { timeout: 10_000 });
          const event = res.data?.data?.event;
          if (!event) return;

          const updateDoc = mapEventToMatch(event, existingMatch);

          await Match.findOneAndUpdate(
            { match_id: existingMatch.match_id },
            { $set: updateDoc },
            { new: true }
          );

          if (updateDoc.status_type === 'finished') {
            await MatchWatchList.findOneAndUpdate(
              { match_id: watch.match_id },
              { active: false }
            );
            console.log(
              `🏁 Match ${watch.match_id} finished — removed from watchlist.`
            );
          }
        } catch (err) {
          // Clean error handling without logging raw data
          if (err.response) {
            // API returned an error status
            console.error(
              `❌ API Error for match ${watch.match_id}: Status ${err.response.status}`
            );
          } else if (err.request) {
            // No response received
            console.error(
              `❌ Network Error for match ${watch.match_id}: No response`
            );
          } else {
            // Other setup errors
            console.error(
              `❌ Error polling match ${watch.match_id}: ${err.message}`
            );
          }
        }
      })
    );

    console.log('✅ Live poll cycle complete.');
  } catch (err) {
    console.error('❌ pollLiveMatchesOnce error:', err.message);
  }
}

cron.schedule(POLL_INTERVAL_CRON, pollLiveMatchesOnce);
console.log('⏳ Live matches job scheduled to run every minute.');

pollLiveMatchesOnce().catch((e) =>
  console.error('Startup live poll error:', e.message)
);