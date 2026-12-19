const axios = require('axios');

async function scrapeStandings() {
  try {
    const { data } = await axios.get(
      'https://api.unik8s.com/api/v1/football/unique-tournament/ym2xwfiotyu669p/season/87dyw5rofw0ni6u/standings/total'
    );

    const standings = data.data.standings[0];

    const formatted = {
      competition_name: standings.stage_name || 'Unknown Competition',
      competition_id: 8, // put real number if you have it
      slug: standings.name,
      type: standings.type,
      season: '2025', // replace with real season if needed
      season_id: data.data.stage[0].id,
      descriptions: standings.rows
        .map((r) => r.promotion?.text || '')
        .filter(Boolean),
      note: null,
      rows: standings.rows.map((row) => ({
        team_name: row.team.name,
        team_id: row.team.sofa_id ? Number(row.team.sofa_id) : null,
        position: row.position,
        matches: row.matches,
        wins: row.wins,
        scores_for: row.scoresFor,
        scores_against: row.scoresAgainst,
        losses: row.losses,
        draws: row.draws,
        points: row.points,
      })),
    };

    console.log(JSON.stringify(formatted, null, 2));
  } catch (error) {
    console.error('Error scraping standings:', error.message);
  }
}

scrapeStandings();
