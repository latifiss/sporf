const fs = require('fs');
const path = require('path');
const axios = require('axios');

const STANDINGS_URL =
  'https://api.uniscore.cc/api/v1/football/unique-tournament/s5ofw4ko275n5ek/season/c467w80ot60rt8p/standings/total';

const TEAMS_FILE = path.join(__dirname, '../../../utils/footballteams.json');
const OUTPUT_FILE = path.join(__dirname, '../../../data/players/zar1.json');

async function fetchAllPlayers() {
  try {
    console.log('Fetching league standings...');

    const teamsData = JSON.parse(fs.readFileSync(TEAMS_FILE, 'utf8'));

    const standingsRes = await axios.get(STANDINGS_URL);
    if (!standingsRes.data || !standingsRes.data.data?.standings?.[0]) {
      console.error('Unexpected standings API response format');
      return;
    }

    const standings = standingsRes.data.data.standings[0];
    const teams = standings.rows.map((row) => row.team);

    console.log(
      `Found ${teams.length} teams. Fetching players for each team...`
    );

    let allPlayers = [];

    // 3. Loop through teams
    for (const team of teams) {
      console.log(`➡️ Fetching players for ${team.name} (${team.id})`);

      try {
        const playersRes = await axios.get(
          `https://api.uniscore.cc/api/v1/football/team/${team.id}/players`
        );

        if (!playersRes.data?.data?.players) {
          console.warn(`⚠️ No players found for ${team.name}`);
          continue;
        }

        // 🔑 Find local team to get your custom team_id
        const localTeam = teamsData.find(
          (t) => t.name.toLowerCase() === team.name.toLowerCase()
        );

        if (!localTeam) {
          console.warn(`⚠️ No local team match found for ${team.name}`);
        }

        // 4. Map players to model format
        const teamPlayers = playersRes.data.data.players.map((p) => {
          const player = p.player;

          return {
            name: player.name,
            image_url: '', // API does not provide player image
            slug: player.slug,
            country_name: player.country?.name || 'Unknown',
            jersey_number: player.shirtNumber,
            position: player.position,
            dateOfBirthTimestamp: player.dateOfBirthTimestamp || null,
            team_name: team.name,
            team_id: localTeam ? localTeam.team_id : null, // ✅ use YOUR team_id here
            player_id: player.id,
          };
        });

        allPlayers = allPlayers.concat(teamPlayers);
      } catch (err) {
        console.error(
          `❌ Failed to fetch players for ${team.name}: ${err.message}`
        );
      }
    }

    // 5. Save all players to file
    fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(allPlayers, null, 2));

    console.log(
      `✅ Saved ${allPlayers.length} players from ${teams.length} teams to ${OUTPUT_FILE}`
    );
  } catch (err) {
    console.error('Error fetching players:', err.message);
  }
}

fetchAllPlayers();
