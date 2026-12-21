const axios = require('axios');

async function fetchAndFormatStandings() {
  const url =
    'https://sdp-prem-prod.premier-league-prod.pulselive.com/api/v5/competitions/8/seasons/2025/standings?live=false';

  try {
    const resp = await axios.get(url, {
      headers: {
        Accept: 'application/json, text/plain, */*',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
      },
    });

    const data = resp.data;

    // Transform into your schema format
    const footballStanding = {
      competition_name: 'Premier League',
      competition_id: 8,
      slug: 'premier-league',
      type: 'total', // since we are using overall standings
      season: '2025/26', // hardcode or pull dynamically if available
      season_id: '2025', // can use the season year as ID
      descriptions: [], // API doesn't provide, leaving empty
      note: '', // API doesn't provide, leaving empty
      rows: data.tables[0].entries.map((entry) => ({
        team_name: entry.team.name,
        team_id: Number(entry.team.id),
        position: entry.overall.position,
        matches: entry.overall.played,
        wins: entry.overall.won,
        scores_for: entry.overall.goalsFor,
        scores_against: entry.overall.goalsAgainst,
        losses: entry.overall.lost,
        draws: entry.overall.drawn,
        points: entry.overall.points,
      })),
    };

    console.log('🎉 TRANSFORMED DATA:');
    console.log(JSON.stringify(footballStanding, null, 2));

    return footballStanding;
  } catch (error) {
    console.error('❌ Error fetching or transforming data');
    console.error(error.response?.status, error.message);
  }
}

fetchAndFormatStandings();
