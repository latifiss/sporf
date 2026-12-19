const axios = require('axios');

// Configuration - Using the correct IDs from your standings
const API_BASE_URL = 'https://api.unik8s.com/api/v1/football';
const STANDINGS_URL =
  'https://api.uniscore.cc/api/v1/football/unique-tournament/bm0nxitogvu9p9u/season/y3d7s6dotg1rq93/standings/total';

// Extract tournament and season IDs from the standings URL
const TOURNAMENT_ID = 'bm0nxitogvu9p9u'; // From standings URL
const SEASON_ID = 'y3d7s6dotg1rq93'; // From standings URL

// Delay function to avoid rate limiting
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function transformPlayerData(player, teamId, teamName) {
  // Ensure we handle missing data gracefully
  const playerData = player || {};
  const nationality = playerData.nationality || {};
  const country = playerData.country || {};
  const team = playerData.team || {};
  const teamCountry = team.country || {};
  const tournament = team.primaryUniqueTournament || {};
  const tournamentCategory = tournament.category || {};
  const marketValueRaw = playerData.proposedMarketValueRaw || {};
  const attributes = playerData.attributes || {};

  return {
    player_id: playerData.id || '',
    name: playerData.name || '',
    shortName: playerData.shortName || '',
    slug: playerData.slug || '',
    jersey_number: playerData.jerseyNumber || 0,
    position: playerData.position || '',
    positionKey: playerData.positionKey || '',
    height: playerData.height || 0,
    preferredFoot: playerData.preferredFoot || '',
    preferredfootKey: playerData.preferredfootKey || '',
    dateOfBirthTimestamp: playerData.dateOfBirthTimestamp || 0,
    contractUntilTimestamp: playerData.contractUntilTimestamp || 0,
    contractTextKey: playerData.contractTextKey || '',
    retireTime: playerData.retireTime || '0',
    nationality: {
      id: nationality.id || '',
      name: nationality.name || '',
    },
    country_name: country.name || '',
    team: {
      id: teamId,
      name: team.name || teamName,
      slug: team.slug || '',
      country: {
        id: teamCountry.id || '',
        name: teamCountry.name || '',
      },
      primaryUniqueTournament: {
        name: tournament.name || '',
        slug: tournament.slug || '',
        category: {
          name: tournamentCategory.name || '',
          slug: tournamentCategory.slug || '',
          id: tournamentCategory.id || '',
        },
      },
    },
    proposedMarketValue: playerData.proposedMarketValue || 0,
    proposedMarketValueRaw: {
      value: marketValueRaw.value || 0,
      currency: marketValueRaw.currency || '',
    },
    attributes: {
      attacking: attributes.attacking || 0,
      creativity: attributes.creativity || 0,
      technical: attributes.technical || 0,
      defending: attributes.defending || 0,
      tactical: attributes.tactical || 0,
    },
    has_match_statistics_players: playerData.has_match_statistics_players || 0,
    has_seasonal_statistics_players:
      playerData.has_seasonal_statistics_players || 0,
    has_average_rating: playerData.has_average_rating || 0,
    has_injury: playerData.has_injury || 0,
    has_transfer: playerData.has_transfer || 0,
    has_honor: playerData.has_honor || 0,
    has_career: playerData.has_career || 0,
    image_url: playerData.image_url || '',
    deathday: playerData.deathday || '0',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

async function scrapeStandings() {
  console.log('📊 Step 1: Scraping standings...');

  try {
    const { data } = await axios.get(STANDINGS_URL);

    if (!data?.data?.standings?.[0]?.rows) {
      throw new Error('Invalid standings data structure');
    }

    const teams = data.data.standings[0].rows
      .filter((row) => row.team?.id && row.team?.name)
      .map((row) => ({
        teamId: row.team.id,
        teamName: row.team.name,
        position: row.position || 0,
        slug: row.team.slug || '',
      }));

    console.log(`✅ Found ${teams.length} valid teams`);
    return {
      tournamentId: TOURNAMENT_ID,
      seasonId: SEASON_ID,
      teams,
    };
  } catch (error) {
    console.error('❌ Error scraping standings:', error.message);
    if (error.response) {
      console.error('API Response status:', error.response.status);
    }
    throw error;
  }
}

function extractPlayersFromResponse(data) {
  const players = [];

  if (!data || !data.data) {
    return players;
  }

  // Extract players from different position categories
  const positionCategories = [
    'goalkeepers',
    'defenders',
    'midfielders',
    'forwards',
  ];

  positionCategories.forEach((category) => {
    if (data.data[category] && Array.isArray(data.data[category])) {
      data.data[category].forEach((item) => {
        if (item.player) {
          players.push(item.player);
        }
      });
    }
  });

  return players;
}

async function scrapeTeamPlayers(teamId, teamName, tournamentId, seasonId) {
  try {
    const url = `${API_BASE_URL}/team/${teamId}/unique-tournament/${tournamentId}/season/${seasonId}/top-players/position?type=total&language=en`;

    console.log(`   ↳ Scraping ${teamName}...`);
    console.log(`   URL: ${url}`);

    const { data } = await axios.get(url, {
      timeout: 10000, // 10 second timeout
    });

    // Debug: Show full response for first team
    if (teamName === 'Red Bull Salzburg') {
      console.log('\n   🔍 Full API response for Red Bull Salzburg:');
      console.log(JSON.stringify(data, null, 2));
    }

    // Extract players from the response
    const playersData = extractPlayersFromResponse(data);

    if (playersData.length === 0) {
      console.log(`   ⚠️  No players extracted for ${teamName}`);
      console.log(`   Response code: ${data.code}`);
      console.log(`   Has data: ${!!data.data}`);

      // Check what's actually in the data
      if (data.data) {
        console.log(`   Data keys: ${Object.keys(data.data).join(', ')}`);
        if (data.data.goalkeepers) {
          console.log(
            `   Goalkeepers array length: ${data.data.goalkeepers.length}`
          );
          if (data.data.goalkeepers[0]) {
            console.log(
              `   First goalkeeper keys: ${Object.keys(
                data.data.goalkeepers[0]
              ).join(', ')}`
            );
          }
        }
      }
    } else {
      console.log(
        `   ✅ Extracted ${playersData.length} players for ${teamName}`
      );

      // Show first player as sample
      if (playersData[0]) {
        const firstPlayer = playersData[0];
        console.log(
          `   👤 Sample: ${firstPlayer.name} (${firstPlayer.position})`
        );
      }
    }

    return playersData.map((player) =>
      transformPlayerData(player, teamId, teamName)
    );
  } catch (error) {
    console.error(
      `   ❌ Error scraping ${teamName} (${teamId}):`,
      error.message
    );

    if (error.response) {
      console.error(`   Status: ${error.response.status}`);

      if (error.response.status === 404) {
        console.error(`   ⚠️  Endpoint not found for team ${teamName}`);
      } else if (error.response.status === 429) {
        console.error(`   ⚠️  Rate limited for team ${teamName}`);
      }
    }

    return []; // Return empty array on error
  }
}

async function testSingleTeam() {
  console.log('🔬 Testing with single team (Red Bull Salzburg)...\n');

  try {
    const teamId = 's4luxy1om0jrihp';
    const teamName = 'Red Bull Salzburg';

    const url = `${API_BASE_URL}/team/${teamId}/unique-tournament/${TOURNAMENT_ID}/season/${SEASON_ID}/top-players/position?type=total&language=en`;

    console.log('Testing URL:', url);

    const { data } = await axios.get(url);
    console.log('\n📋 API Response Summary:');
    console.log(`Code: ${data.code}`);
    console.log(`Message: ${data.message}`);
    console.log(`Has data: ${!!data.data}`);

    if (data.data) {
      console.log('\n📊 Data structure:');
      Object.keys(data.data).forEach((key) => {
        const value = data.data[key];
        if (Array.isArray(value)) {
          console.log(`  ${key}: Array with ${value.length} items`);
          if (value.length > 0 && value[0]) {
            console.log(
              `    First item keys: ${Object.keys(value[0]).join(', ')}`
            );
            if (value[0].player) {
              console.log(`    Has player object: Yes`);
              console.log(`    Player name: ${value[0].player.name}`);
            }
          }
        }
      });

      // Extract and show all players
      const players = extractPlayersFromResponse(data);
      console.log(`\n✅ Extracted ${players.length} players:`);

      players.slice(0, 5).forEach((player, index) => {
        console.log(
          `  ${index + 1}. ${player.name} - ${player.position} (${
            player.age
          } years)`
        );
      });

      if (players.length > 5) {
        console.log(`  ... and ${players.length - 5} more players`);
      }

      // Transform first player to show model format
      if (players.length > 0) {
        const transformed = transformPlayerData(players[0], teamId, teamName);
        console.log('\n🧪 First player transformed to model format:');
        console.log(JSON.stringify(transformed, null, 2));
      }
    }
  } catch (error) {
    console.error('Test failed:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

async function scrapeAllPlayers() {
  console.log('🚀 Starting player scraper for Austrian Bundesliga...\n');
  console.log(`Tournament ID: ${TOURNAMENT_ID}`);
  console.log(`Season ID: ${SEASON_ID}\n`);

  const startTime = Date.now();
  let totalPlayers = 0;
  let successfulTeams = 0;
  let failedTeams = 0;

  try {
    // Step 1: Get standings
    const standingsData = await scrapeStandings();
    const { tournamentId, seasonId, teams } = standingsData;

    console.log(`\n🔍 Found ${teams.length} teams to scrape\n`);

    // Step 2: Scrape players for each team with rate limiting
    const allPlayers = [];
    const batchSize = 1; // Process 1 team at a time to avoid rate limiting
    const delayTime = 2000; // 2 seconds delay between teams

    for (let i = 0; i < teams.length; i += batchSize) {
      const batch = teams.slice(i, i + batchSize);
      const teamNumber = i + 1;

      console.log(`\n🏆 Team ${teamNumber}/${teams.length}:`);

      for (const team of batch) {
        const players = await scrapeTeamPlayers(
          team.teamId,
          team.teamName,
          tournamentId,
          seasonId
        );

        // Add team position to each player
        const playersWithPosition = players.map((player) => ({
          ...player,
          teamPosition: team.position,
        }));

        allPlayers.push(...playersWithPosition);
        totalPlayers += players.length;

        if (players.length > 0) {
          successfulTeams++;
          console.log(
            `   📊 Added ${players.length} players from ${team.teamName}`
          );
        } else {
          failedTeams++;
          console.log(`   ⚠️  No players extracted from ${team.teamName}`);
        }

        // Delay between teams (except after last team)
        if (teamNumber < teams.length) {
          console.log(`   ⏳ Waiting ${delayTime}ms before next team...`);
          await delay(delayTime);
        }
      }
    }

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log('\n' + '═'.repeat(60));
    console.log('🎉 SCRAPING COMPLETED!');
    console.log('═'.repeat(60));
    console.log(`⏱️  Duration: ${duration} seconds`);
    console.log(`🏆 Teams with players: ${successfulTeams}`);
    console.log(`⚠️  Teams without players: ${failedTeams}`);
    console.log(`👤 Total players scraped: ${totalPlayers}`);

    // Show detailed results
    if (allPlayers.length > 0) {
      console.log('\n👤 SAMPLE PLAYERS:');
      console.log('─'.repeat(40));

      // Show first 3 players as samples
      allPlayers.slice(0, 3).forEach((player, index) => {
        console.log(`${index + 1}. ${player.name}`);
        console.log(`   Team: ${player.team.name}`);
        console.log(`   Position: ${player.position}`);
        console.log(`   Jersey: #${player.jersey_number}`);
        console.log(
          `   Age: ${
            player.dateOfBirthTimestamp
              ? Math.floor(
                  (Date.now() / 1000 - player.dateOfBirthTimestamp) / 31557600
                )
              : 'N/A'
          } years`
        );
        console.log('');
      });

      // Show player count by team
      console.log('\n📊 PLAYERS BY TEAM:');
      console.log('─'.repeat(40));

      const teamCounts = {};
      allPlayers.forEach((player) => {
        const teamName = player.team.name;
        teamCounts[teamName] = (teamCounts[teamName] || 0) + 1;
      });

      Object.entries(teamCounts).forEach(([team, count]) => {
        console.log(`${team}: ${count} players`);
      });

      // Save to file
      const fs = require('fs');
      const filename = `players_${Date.now()}.json`;
      fs.writeFileSync(filename, JSON.stringify(allPlayers, null, 2));
      console.log(`\n💾 Players data saved to ${filename}`);
    } else {
      console.log('\n⚠️  No players were scraped!');
    }

    return {
      status: 'success',
      players: allPlayers,
      summary: {
        totalPlayers,
        successfulTeams,
        failedTeams,
        totalTeams: teams.length,
        tournamentId,
        seasonId,
        duration: `${duration}s`,
        scrapeTime: new Date(),
      },
    };
  } catch (error) {
    console.error('\n❌ Fatal error in scraper:', error.message);

    return {
      status: 'error',
      error: error.message,
      players: [],
      summary: {
        totalPlayers: 0,
        successfulTeams: 0,
        failedTeams: 0,
        totalTeams: 0,
        duration: '0s',
        scrapeTime: new Date(),
      },
    };
  }
}

// Run immediately when called directly
if (require.main === module) {
  // First run the single team test
  testSingleTeam()
    .then(() => {
      console.log('\n' + '═'.repeat(60));
      console.log('Now running full scraper...');
      console.log('═'.repeat(60));
      return scrapeAllPlayers();
    })
    .then((result) => {
      if (result.status === 'success') {
        console.log('\n✅ Scraping completed successfully!');
        process.exit(0);
      } else {
        console.error('\n❌ Scraping failed:', result.error);
        process.exit(1);
      }
    })
    .catch((err) => {
      console.error('\n💥 Unexpected error:', err);
      process.exit(1);
    });
}

module.exports = {
  scrapeAllPlayers,
  transformPlayerData,
  scrapeStandings,
  scrapeTeamPlayers,
  extractPlayersFromResponse,
  testSingleTeam,
};
