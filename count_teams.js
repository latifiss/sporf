const fs = require('fs');

const data = JSON.parse(
  fs.readFileSync('c:\\Users\\latif\\Music\\26\\sport.teams.json', 'utf8')
);

const countryCount = {};
const leagueCount = {};

data.forEach((team) => {
  const country = team.country_name;
  const league = team.league_name;

  if (countryCount[country]) {
    countryCount[country]++;
  } else {
    countryCount[country] = 1;
  }

  if (league) {
    if (leagueCount[league]) {
      leagueCount[league]++;
    } else {
      leagueCount[league] = 1;
    }
  }
});

console.log('Teams per country:');
Object.entries(countryCount)
  .sort((a, b) => b[1] - a[1])
  .forEach(([country, count]) => {
    console.log(`${country}: ${count}`);
  });

console.log('\nTeams per league:');
Object.entries(leagueCount)
  .sort((a, b) => b[1] - a[1])
  .forEach(([league, count]) => {
    console.log(`${league}: ${count}`);
  });
