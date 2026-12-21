const axios = require('axios');
const path = require('path');
const fs = require('fs');

async function sco1() {
  try {
    const teamsFile = path.join(__dirname, '../../../../utils/footballteams.json');
    const teamsData = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    const { data } = await axios.get(
      'https://api.unik8s.com/api/v1/football/unique-tournament/s5ofw4ko9gp1anu/season/s5ofw4kotv6n5ek/standings/total'
    );

    const standings = data.data.standings[0];

    const formatted = {
      competition_name: 'Scottish Premiership',
      competition_id: 36,
      slug: 'premiership-standings',
      type: 'total',
      season: '2025/2026',
      season_id: data.data.stage[0].id,
      descriptions: standings.rows
        .map((r) => r.promotion?.text || '')
        .filter(Boolean),
      note: null,
      rows: standings.rows.map((row) => {
        const localTeam = teamsData.find(
          (team) => team.name.toLowerCase() === row.team.name.toLowerCase()
        );

        return {
          team_name: row.team.name,
          short_name: localTeam ? localTeam.short_name : null,
          team_id: localTeam ? localTeam.team_id : null,
          position: row.position,
          matches: row.matches,
          wins: row.wins,
          scores_for: row.scoresFor,
          scores_against: row.scoresAgainst,
          losses: row.losses,
          draws: row.draws,
          points: row.points,
        };
      }),
    };

    console.log(JSON.stringify(formatted, null, 2));
    return formatted;
  } catch (error) {
    console.error('Error scraping standings:', error.message);
    return null;
  }
}

if (require.main === module) {
  sco1();
}

module.exports = sco1;
