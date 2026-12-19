const axios = require('axios');

async function fetchSingleMatch(match_id) {
  try {
    const url = `https://api.uniscore.cc/api/v1/football/event/${match_id}`;
    const { data } = await axios.get(url);

    if (!data?.data?.event) return null;

    const event = data.data.event;

    return {
      competition_name: event.tournament?.name || '',
      competition_id: event.tournament?.id ?? '',
      round: event.roundInfo?.round?.toString() || '',
      status_code: event.status?.code ?? '',
      status_description: event.status?.description || 'not_started',
      status_type: event.status?.type || 'not_started',
      winner_code: event.winnerCode ?? '',
      venue_name: event.venue?.stadium?.name ?? '',
      venue_city: event.venue?.city?.name ?? '',
      venue_country: event.venue?.country?.name ?? '',
      home_team_name: event.homeTeam?.name ?? '',
      home_team_id: event.homeTeam?.id ?? '',
      away_team_name: event.awayTeam?.name ?? '',
      away_team_id: event.awayTeam?.id ?? '',
      homeScore_current: event.homeScore?.current ?? '',
      homeScore_period1: event.homeScore?.period1 ?? '',
      homeScore_period2: event.homeScore?.period2 ?? '',
      homeScore_period3: event.homeScore?.period3 ?? '',
      homeScore_period4: event.homeScore?.period4 ?? '',
      homeScore_penalties: event.homeScore?.penalty_score ?? '',
      homeScore_normaltime: event.homeScore?.ft_score_only ?? '',
      awayScore_current: event.awayScore?.current ?? '',
      awayScore_period1: event.awayScore?.period1 ?? '',
      awayScore_period2: event.awayScore?.period2 ?? '',
      awayScore_period3: event.awayScore?.period3 ?? '',
      awayScore_period4: event.awayScore?.period4 ?? '',
      awayScore_penalties: event.awayScore?.penalty_score ?? '',
      awayScore_normaltime: event.awayScore?.ft_score_only ?? '',
      currentPeriodStartTimestamp:
        event.time?.currentPeriodStartTimestamp ?? '',
      match_id: event.id ?? '',
      startTimestamp: event.startTimestamp ?? '',
      slug: event.slug || '',
      finalResultOnly: event.lineup === 0 ? false : true,
    };
  } catch (err) {
    console.error(`❌ Failed to fetch single match ${match_id}:`, err.message);
    return null;
  }
}

module.exports = { fetchSingleMatch };
