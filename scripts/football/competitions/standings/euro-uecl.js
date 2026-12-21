const axios = require('axios');
const path = require('path');
const fs = require('fs');

/**
 * Normalize any string safely
 */
function normalize(value) {
  return typeof value === 'string' ? value.toLowerCase().trim() : null;
}

/**
 * Get all possible names a team can have
 * (name, short_name, abbreviation_name[])
 */
function getAllTeamNames(team) {
  if (!team) return [];

  return [
    team.name,
    team.short_name,
    ...(Array.isArray(team.abbreviation_name) ? team.abbreviation_name : []),
  ]
    .map(normalize)
    .filter(Boolean);
}

async function euroUecl() {
  try {
    // Load local teams database
    const teamsFile = path.join(__dirname, '../../../utils/footballteams.json');

    const teamsData = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    // Fetch standings
    const { data } = await axios.get(
      'https://api.unik8s.com/api/v1/football/unique-tournament/s5ofw4ko557n5ek/season/neo1xaso6kmr6iv/standings/total?language=en'
    );

    const standings = data?.data?.standings?.[0];

    if (!standings || !Array.isArray(standings.rows)) {
      throw new Error('Invalid standings structure');
    }

    const formatted = {
      competition_name: 'Uefa Champions League',
      competition_id: 310,
      slug: 'uefa-champions-league-standings',
      type: 'total',
      season: '2025/2026',
      season_id: data?.data?.stage?.[0]?.id ?? null,

      descriptions: standings.rows
        .map((r) => r?.promotion?.text)
        .filter(Boolean),

      note: null,

      rows: standings.rows.map((row) => {
        const rowTeamNames = getAllTeamNames(row.team);

        const localTeam = teamsData.find((team) => {
          const localNames = getAllTeamNames(team);
          return localNames.some((name) => rowTeamNames.includes(name));
        });

        // Log unmatched teams (once per run)
        if (!localTeam) {
          console.warn('[UNMATCHED TEAM]', row.team?.name);
        }

        return {
          team_name: row.team.name,
          short_name: localTeam?.short_name ?? row.team.short_name ?? null,
          team_id: localTeam?.team_id ?? null,

          position: row.position,
          matches: row.matches,
          wins: row.wins,
          draws: row.draws,
          losses: row.losses,
          scores_for: row.scoresFor,
          scores_against: row.scoresAgainst,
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
  euroUecl();
}

module.exports = euroUecl;
