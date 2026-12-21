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

async function usa1() {
  try {
    // Load local teams database
    const teamsFile = path.join(
      __dirname,
      '../../../../utils/basketballteams.json'
    );

    const teamsData = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    // Fetch standings
    const { data } = await axios.get(
      'https://api.unik8s.com/api/v1/basketball/unique-tournament/70asdo2eb4t7tmm/season/c9dxsqza051r5s2/standings'
    );

    const stages = data?.data?.stages || [];
    const standings = data?.data?.standings || [];

    if (!Array.isArray(standings)) {
      throw new Error('Invalid standings structure');
    }

    // Track unmatched teams
    const unmatchedTeams = [];

    // Transform API response to match your schema structure
    const standingData = {
      code: data.code || 3,
      data: {
        stages: stages.map((stage) => ({
          id: stage.id || '',
          name: stage.name || null,
        })),
        standings: standings.map((standingGroup) => ({
          id: standingGroup.id || '',
          name: standingGroup.name || '',
          rows: (standingGroup.rows || []).map((row) => {
            const rowTeamNames = getAllTeamNames(row.team);

            const localTeam = teamsData.find((team) => {
              const localNames = getAllTeamNames(team);
              return localNames.some((name) => rowTeamNames.includes(name));
            });

            if (!localTeam && row.team?.name) {
              unmatchedTeams.push(row.team.name);
              console.warn('[UNMATCHED TEAM]', row.team.name);
            }

            // Use local team_id from basketballteams.json if found, otherwise use API team id
            const teamId = localTeam?.team_id || row.team?.id || '';

            return {
              team: {
                id: teamId, // This now uses team_id from local JSON when available
                name: row.team?.name || '',
                shortname: localTeam?.short_name || row.team?.short_name || '',
              },
              stage_id: row.stage_id || '',
              position: row.position || 0,
              matches: row.matches || 0,
              wins: row.wins || 0,
              losses: row.losses || 0,
              streak: row.streak || 0,
            };
          }),
        })),
      },
      message: data.message || '',
      lastUpdated: new Date(),
      season: '2023-2024', // Extract from API if available
      league: 'NBA', // Extract from API if available
    };

    // Log summary of unmatched teams
    if (unmatchedTeams.length > 0) {
      console.warn(`\n⚠️  Found ${unmatchedTeams.length} unmatched team(s):`);
      unmatchedTeams.forEach((team) => console.warn(`  - ${team}`));
    }

    // Log the transformed data structure
    console.log(JSON.stringify(standingData, null, 2));

    return standingData;
  } catch (error) {
    console.error('Error scraping standings:', error.message);

    // Return error structure matching your schema
    return {
      code: 500,
      data: {
        stages: [],
        standings: [],
      },
      message: `Error: ${error.message}`,
      lastUpdated: new Date(),
      season: '2023-2024',
      league: 'NBA',
    };
  }
}

if (require.main === module) {
  usa1()
    .then((result) => {
      if (result && result.code === 500) {
        console.error('Scraping failed with error:', result.message);
        process.exit(1);
      } else {
        console.log('Scraping completed successfully');
        process.exit(0);
      }
    })
    .catch((err) => {
      console.error('Fatal error:', err);
      process.exit(1);
    });
}

module.exports = usa1;
