const https = require('https');

const url =
  'https://api.uniscore.cc/api/v1/football/event/mx7a61lrvdclwi4/home/g38gsxoohwqrl7t/away/c9dxsq8oroqr5s2/statistics';

function extractMatchId(url) {
  const match = url.match(/\/event\/([^\/]+)\/home/);
  return match ? match[1] : null;
}

function fetchStatistics() {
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
            resolve(JSON.parse(data));
          } catch (err) {
            reject(err);
          }
        });
      })
      .on('error', reject);
  });
}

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

  const normalized = { ...defaultStats, ...foundStats };

  return {
    match_id: matchId,
    ...normalized,
  };
}

async function main() {
  try {
    const matchId = extractMatchId(url);
    if (!matchId) {
      console.log('Could not extract match ID from URL');
      return;
    }

    const raw = await fetchStatistics();
    const formatted = normalizeStats(raw, matchId);

    if (!formatted) {
      console.log('No statistics found for this match.');
      return;
    }

    console.log(JSON.stringify(formatted, null, 2));
  } catch (err) {
    console.error('Error:', err.message);
  }
}

main();
