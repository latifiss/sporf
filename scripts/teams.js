const fs = require('fs');

// Read the source file
const rawData = fs.readFileSync('dd.json', 'utf8');
const sourceData = JSON.parse(rawData);

// Transform the data
const transformedData = sourceData.rankings.map((item, index) => {
  const team = item.team;

  return {
    name: team.name,
    image_url: '', // Not available in source data
    slug: team.slug,
    short_name: team.shortName,
    fullName: team.name, // Using name as fullName since not available
    nameCode: team.nameCode,
    gender: team.gender,
    team_id: team.id,
    country_name: team.country?.name || '',
    country_alpha2: team.country?.alpha2 || '',
    sport_name: team.sport.name,
    sport_slug: team.sport.slug,
    stadium_city_name: '',
    stadium_name: '',
    stadium_capacity: '',
    foundationDateTimestamp: '',
    isNational: 'true', // All teams in source are national teams
    primary_color: team.teamColors?.primary || '#c9a752',
    secondary_color: team.teamColors?.secondary || '#705b2c',
    text_color: team.teamColors?.text || '#ffffff',
    league_name: '', // Not available in source data
    league_id: 0, // Not available in source data
    pregameForm: {
      position: item.ranking,
      value: Math.round(item.points).toString(), // Converting points to string
      form: [], // Form data not available in source
    },
  };
});

// Write to output file
fs.writeFileSync('teams.json', JSON.stringify(transformedData, null, 2));

console.log(`Successfully transformed ${transformedData.length} teams!`);
console.log('Data written to teams.json');
