const axios = require('axios');
const fs = require('fs');
const path = require('path');

async function nig1() {
  try {
    const teamsFile = path.join(__dirname, '../../../utils/footballteams.json');
    const teamsData = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    const { data } = await axios.get(
      'https://api.uniscore.cc/api/v1/football/tournament/2l31xgood1csjyf/season/jz5xx7no5o5rbib/stage/q69zrnld49arah5/events'
    );

    const events = data?.data?.events || [];

    const formattedMatches = events.map((event) => {
      const homeTeam = teamsData.find(
        (t) =>
          t.name.toLowerCase() === event.homeTeam?.name?.toLowerCase() ||
          t.short_name?.toLowerCase() ===
            event.homeTeam?.shortName?.toLowerCase()
      );

      const awayTeam = teamsData.find(
        (t) =>
          t.name.toLowerCase() === event.awayTeam?.name?.toLowerCase() ||
          t.short_name?.toLowerCase() ===
            event.awayTeam?.shortName?.toLowerCase()
      );

      return {
        competition_name: 'Nigeria Professional Football League',
        competition_id: 2060,
        round: event.roundInfo?.round?.toString() || '',
        status_code: event.status?.code ?? '',
        status_description: event.status?.description || 'not_started',
        status_type: event.status?.type || 'not_started',
        winner_code: event.roundInfo?.winnerCode ?? '',
        venue_name: event.venue?.stadium?.name ?? '',
        venue_city: event.venue?.city?.name ?? '',
        venue_country: event.venue?.country?.name ?? '',
        home_team_name: event.homeTeam?.name ?? '',
        home_team_id: homeTeam ? homeTeam.team_id : '',
        away_team_name: event.awayTeam?.name ?? '',
        away_team_id: awayTeam ? awayTeam.team_id : '',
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
    });

    return {
      matches: formattedMatches,
      matchesCount: formattedMatches.length,
    };
  } catch (error) {
    return { matchesCount: 0, matches: [] };
  }
}

if (require.main === module) {
  nig1();
}

module.exports = nig1;