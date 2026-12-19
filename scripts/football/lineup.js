const https = require('https');

const url =
  'https://api.uniscore.cc/api/v1/football/event/mx7a61lrvdclwi4/lineups';

function fetchLineups() {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = '';

        if (res.statusCode < 200 || res.statusCode >= 300) {
          return reject(new Error(`Status Code: ${res.statusCode}`));
        }

        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            resolve(parsed);
          } catch (err) {
            reject(err);
          }
        });
      })
      .on('error', reject);
  });
}

function normalizePlayer(p) {
  return {
    player_id: p.player?.id ?? null,
    player_name: p.player?.name ?? '',
    player_country: p.player?.coutry?.name ?? '',
    position: p.position ?? '',
    shirt_number: p.shirtNumber ?? null,
    is_captain: p.captain ?? false,
    is_substitute: p.substitute ?? false,
  };
}

function normalizeLineup(apiResponse) {
  if (!apiResponse?.data) return null;

  const { matchId, competitionId, seasonId, home, away } = apiResponse.data;

  const normalizeTeam = (team) => ({
    team_id: team.team?.id ?? null,
    team_name: team.team?.name ?? '',
    formation: team.formation ?? '',
    coach: {
      coach_id: team.coach?.id ?? null,
      coach_name: team.coach?.name ?? '',
    },
    startingXI: team.players.filter((p) => !p.substitute).map(normalizePlayer),
    substitutes: team.players.filter((p) => p.substitute).map(normalizePlayer),
  });

  return {
    match_id: matchId,
    competition_id: competitionId,
    season_id: seasonId,
    home_team: normalizeTeam(home),
    away_team: normalizeTeam(away),
  };
}

async function main() {
  try {
    const raw = await fetchLineups();
    const formatted = normalizeLineup(raw);

    if (!formatted) {
      console.log('No lineup data found.');
      return;
    }

    console.log('Normalized Lineup:', JSON.stringify(formatted, null, 2));

    // Here you could do:
    // const { MatchLineup } = require('./models/matchLineup');
    // await MatchLineup.create(formatted);
    // console.log('Match lineup saved!');
  } catch (err) {
    console.error('Error:', err.message);
  }
}

main();
