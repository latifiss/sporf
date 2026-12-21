const axios = require('axios');
const path = require('path');
const fs = require('fs');

async function usa1() {
  try {
    // Load and validate local teams data
    const teamsFile = path.join(__dirname, '../../../utils/footballteams.json');
    const teamsData = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    // Debug: Show first few teams from your local file
    console.log('Sample of teams from footballteams.json:');
    console.log(
      teamsData.slice(0, 5).map((t) => ({
        name: t?.name,
        team_id: t?.team_id,
        short_name: t?.short_name,
      }))
    );

    // Fetch API data
    const { data } = await axios.get(
      'https://api.unik8s.com/api/v1/football/unique-tournament/no03wnpoo2twd8j/season/jz5xx7no57qrbib/standings/total'
    );

    // Validate API response structure
    if (!data?.data?.standings || !Array.isArray(data.data.standings)) {
      throw new Error('Invalid API response structure: standings missing');
    }

    console.log(`API returned ${data.data.standings.length} standings groups`);

    // FIX: Combine all rows from ALL standings groups (Group A + Group B)
    const allRows = data.data.standings.flatMap((standing, groupIndex) => {
      const rows = standing.rows || [];
      console.log(`Group ${groupIndex + 1} has ${rows.length} teams`);
      return rows.map((row) => ({
        ...row,
        group: groupIndex, // Keep track of which group
        group_name: standing.name, // Keep group name
      }));
    });

    console.log(`\nTotal teams from API: ${allRows.length}`);
    console.log('First few teams from API:');
    console.log(
      allRows.slice(0, 5).map((r) => ({
        name: r?.team?.name,
        short_name: r?.team?.short_name,
        group: r.group,
      }))
    );

    // Process each row
    const processedRows = allRows
      .map((row) => {
        // Skip rows without team data
        if (!row?.team?.name) {
          console.warn(`Skipping row with no team name in group ${row.group}`);
          return null;
        }

        // Try to find matching team
        let localTeam = teamsData.find(
          (team) =>
            team.name && team.name.toLowerCase() === row.team.name.toLowerCase()
        );

        // If no exact match, try short name
        if (!localTeam && row.team.short_name) {
          localTeam = teamsData.find(
            (team) =>
              team.short_name &&
              team.short_name.toLowerCase() ===
                row.team.short_name.toLowerCase()
          );
        }

        // Debug for mismatches
        if (!localTeam) {
          console.log(
            `No match found for: "${row.team.name}" (short: "${row.team.short_name}") in group ${row.group}`
          );
        } else {
          console.log(
            `Matched: "${row.team.name}" -> "${localTeam.name}" (id: ${localTeam.team_id}) in group ${row.group}`
          );
        }

        return {
          team_name: row.team.name,
          short_name: localTeam ? localTeam.short_name : row.team.short_name,
          team_id: localTeam ? localTeam.team_id : null,
          position: row.position || 0,
          matches: row.matches || 0,
          wins: row.wins || 0,
          scores_for: row.scoresFor || 0,
          scores_against: row.scoresAgainst || 0,
          losses: row.losses || 0,
          draws: row.draws || 0,
          points: row.points || 0,
          group: row.group_name || `Group ${row.group + 1}`, // Include group info
        };
      })
      .filter((row) => row !== null);

    // Check how many matches we got
    const matchedCount = processedRows.filter(
      (row) => row.team_id !== null
    ).length;
    const unmatchedCount = processedRows.filter(
      (row) => row.team_id === null
    ).length;
    console.log(
      `\nMatch results: ${matchedCount} matched, ${unmatchedCount} unmatched`
    );
    console.log(`Total processed rows: ${processedRows.length}`);

    // Create final formatted response
    const formatted = {
      competition_name: 'Major League Soccer',
      competition_id: 3830,
      slug: 'major-league-soccer-standings',
      type: 'total',
      season: '2025/2026',
      season_id: data.data.stage?.[0]?.id || null,
      descriptions: allRows
        .map((r) => r.promotion?.text || '')
        .filter(Boolean)
        .filter((value, index, self) => self.indexOf(value) === index), // Unique values
      note: `Includes ${data.data.standings.length} groups with ${processedRows.length} total teams`,
      rows: processedRows,
    };

    console.log(
      `\nSuccessfully processed ${processedRows.length} teams (should be 30)`
    );
    console.log(JSON.stringify(formatted, null, 2));

    // Final verification
    if (processedRows.length !== 30) {
      console.warn(
        `WARNING: Expected 30 teams but got ${processedRows.length}`
      );
      console.log(
        'Available groups in API:',
        data.data.standings.map(
          (s, i) => `${i + 1}: ${s.name} (${s.rows?.length || 0} teams)`
        )
      );
    }

    return formatted;
  } catch (error) {
    console.error('Error scraping standings:', error.message);
    console.error('Full error:', error.response?.data || error);
    return null;
  }
}

if (require.main === module) {
  usa1();
}

module.exports = usa1;
