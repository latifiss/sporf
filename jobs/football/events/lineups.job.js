const cron = require('node-cron');
const axios = require('axios');
const { MatchLineup } = require('../../../models/football/events/lineups.model');
const {
  MatchWatchList,
} = require('../../../models/football/watchlist/event-watchlist.model');
const { Match } = require('../../../models/football/events/event.model');

const POLL_INTERVAL_CRON = '*/15 * * * *'; // every 15 minutes
const LINEUP_SCRAPE_WINDOW_MINUTES = 140; // Scrape for 140 minutes after match start
const NOW = () => Math.floor(Date.now() / 1000);
const MINUTES_TO_SECONDS = (minutes) => minutes * 60;

console.log('🚀🚀🚀 LINEUPS CRON: Starting initialization...');
console.log('📅📅📅 LINEUPS: Configuration loaded');
console.log(`   ⏰ Poll interval: ${POLL_INTERVAL_CRON}`);
console.log(`   ⏳ Scrape window: ${LINEUP_SCRAPE_WINDOW_MINUTES} minutes after match start`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

// --- Check if we should fetch lineup for a match ---
function shouldFetchLineup(match, watchEntry) {
  const now = NOW();

  // If match hasn't started yet
  if (!match.startTimestamp || match.startTimestamp > now) {
    return { shouldFetch: false, reason: '⏳ Match not started yet' };
  }

  // Calculate time since match started
  const timeSinceStart = now - match.startTimestamp;

  // Check if we're within the 140-minute window after match start
  if (timeSinceStart > MINUTES_TO_SECONDS(LINEUP_SCRAPE_WINDOW_MINUTES)) {
    const minutesPassed = Math.floor(timeSinceStart / 60);
    return {
      shouldFetch: false,
      reason: `⏰ Match started ${minutesPassed} minutes ago (beyond ${LINEUP_SCRAPE_WINDOW_MINUTES}-min window)`,
    };
  }

  // Check if lineup already exists and match is finished
  if (match.status_type === 'finished') {
    return {
      shouldFetch: true,
      reason: '🏁 Match finished, final lineup needed',
    };
  }

  return { shouldFetch: true, reason: '✅ Within lineup scraping window' };
}

// --- Player formatter ---
function formatPlayer(playerData) {
  return {
    player_id: playerData.player?.id || '',
    player_name: playerData.player?.name || playerData.player?.fullName || '',
    player_country: playerData.player?.coutry?.name || '',
    position: playerData.position || playerData.player?.position || '',
    shirt_number: playerData.shirtNumber || playerData.jerseyNumber || null,
    is_captain: playerData.captain || false,
    is_substitute: playerData.substitute || false,
    rating: playerData.rating || null,
  };
}

// --- Team formatter ---
function formatTeam(teamData, isHome = true) {
  if (!teamData) {
    return {
      team_id: null,
      team_name: '',
      formation: '',
      coach: {
        coach_id: null,
        coach_name: '',
      },
      startingXI: [],
      substitutes: [],
      missingPlayers: [],
      isNationalTeam: false,
    };
  }

  // Separate starting XI and substitutes
  const players = teamData.players || [];
  const startingXI = players.filter((p) => !p.substitute).map(formatPlayer);
  const substitutes = players.filter((p) => p.substitute).map(formatPlayer);

  // Format missing players
  const missingPlayers = (teamData.missingPlayers || []).map((mp) => ({
    player_id: mp.player?.id || '',
    player_name: mp.player?.name || mp.player?.fullName || '',
    player_country: mp.player?.coutry?.name || '',
    position: mp.player?.position || '',
    injury_type: mp.type || '',
    injury_reason: mp.reason || null,
  }));

  return {
    team_id: null, // You might want to get this from match data
    team_name: '', // You might want to get this from match data
    formation: teamData.formation || '',
    coach: {
      coach_id: teamData.coach?.id || null,
      coach_name: teamData.coach?.name || '',
    },
    startingXI,
    substitutes,
    missingPlayers,
    isNationalTeam: teamData.isNationalTeam || false,
  };
}

// --- Fetch + save one lineup ---
async function fetchAndSaveLineup(match) {
  try {
    const url = `https://api.uniscore.cc/api/v1/football/event/${encodeURIComponent(
      match.match_id,
    )}/lineups`;

    console.log(`🌐🌐🌐 LINEUPS: Calling API for match ${match.match_id}`);
    console.log(`   🔗 URL: ${url}`);
    console.log(`   🏠 Home: ${match.home_team_name}`);
    console.log(`   🚌 Away: ${match.away_team_name}`);

    const res = await axios.get(url, { timeout: 10_000 });
    console.log(`📥📥📥 LINEUPS: API Response received`);
    console.log(`   ✅ Status: ${res.status} ${res.statusText}`);
    console.log(`   ⏱️  Response time: ${res.headers?.['response-time'] || 'N/A'}ms`);

    const lineupData = res.data?.data;

    // ALWAYS create a lineup document, even if API returns no data
    let lineupDoc;

    if (lineupData) {
      console.log(`📊📊📊 LINEUPS: Received lineup data`);
      console.log(`   🆔 Match ID: ${match.match_id}`);
      console.log(`   🏠 Home formation: ${lineupData.home?.formation || 'N/A'}`);
      console.log(`   🚌 Away formation: ${lineupData.away?.formation || 'N/A'}`);
      console.log(`   ✅ Confirmed: ${lineupData.confirmed || false}`);
      console.log(`   📋 Total home players: ${lineupData.home?.players?.length || 0}`);
      console.log(`   📋 Total away players: ${lineupData.away?.players?.length || 0}`);

      // Format the lineup data to match your schema
      lineupDoc = {
        match_id: match.match_id,
        competition_id: match.competition_id || '',
        season_id: match.season_id || '',
        home_team: {
          team_id: match.home_team_id || null,
          team_name: match.home_team_name || '',
          formation: lineupData.home?.formation || '',
          coach: {
            coach_id: lineupData.home?.coach?.id || null,
            coach_name: lineupData.home?.coach?.name || '',
          },
          startingXI: (lineupData.home?.players || [])
            .filter((p) => !p.substitute)
            .map(formatPlayer),
          substitutes: (lineupData.home?.players || [])
            .filter((p) => p.substitute)
            .map(formatPlayer),
        },
        away_team: {
          team_id: match.away_team_id || null,
          team_name: match.away_team_name || '',
          formation: lineupData.away?.formation || '',
          coach: {
            coach_id: lineupData.away?.coach?.id || null,
            coach_name: lineupData.away?.coach?.name || '',
          },
          startingXI: (lineupData.away?.players || [])
            .filter((p) => !p.substitute)
            .map(formatPlayer),
          substitutes: (lineupData.away?.players || [])
            .filter((p) => p.substitute)
            .map(formatPlayer),
        },
        provider: lineupData.provider || null,
        type: lineupData.type || null,
        confirmed: lineupData.confirmed || false,
        last_checked: NOW(),
      };
    } else {
      console.log(`⚠️⚠️⚠️ LINEUPS: No data in API response`);
      console.log(`   🆔 Match ID: ${match.match_id}`);
      console.log(`   ❌ API returned empty data object`);
      console.log(`   🛠️  Creating empty lineup document...`);

      // Create empty lineup document
      lineupDoc = {
        match_id: match.match_id,
        competition_id: match.competition_id || '',
        season_id: match.season_id || '',
        home_team: {
          team_id: match.home_team_id || null,
          team_name: match.home_team_name || '',
          formation: '',
          coach: {
            coach_id: null,
            coach_name: '',
          },
          startingXI: [],
          substitutes: [],
        },
        away_team: {
          team_id: match.away_team_id || null,
          team_name: match.away_team_name || '',
          formation: '',
          coach: {
            coach_id: null,
            coach_name: '',
          },
          startingXI: [],
          substitutes: [],
        },
        provider: null,
        type: null,
        confirmed: false,
        last_checked: NOW(),
      };
    }

    console.log(`💾💾💾 LINEUPS: Saving to database...`);
    console.log(`   🆔 Match ID: ${match.match_id}`);
    console.log(`   📁 Collection: MatchLineup`);
    console.log(`   🔄 Operation: Upsert`);

    // Upsert the lineup document
    const result = await MatchLineup.findOneAndUpdate(
      { match_id: match.match_id },
      { $set: lineupDoc },
      {
        upsert: true,
        new: true,
        runValidators: true,
      },
    );

    console.log(`✅✅✅ LINEUPS: Successfully saved!`);
    console.log(`   🏆 Match: ${match.home_team_name} vs ${match.away_team_name}`);
    console.log(`   🏠 Home: ${result.home_team.startingXI.length} ⭐ starters, ${result.home_team.substitutes.length} 💺 subs`);
    console.log(`   🚌 Away: ${result.away_team.startingXI.length} ⭐ starters, ${result.away_team.substitutes.length} 💺 subs`);
    console.log(`   ✅ Confirmed: ${result.confirmed ? '✔️ Yes' : '❌ No'}`);
    console.log(`   🏗️  Home formation: ${result.home_team.formation || 'N/A'}`);
    console.log(`   🏗️  Away formation: ${result.away_team.formation || 'N/A'}`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    return result;
  } catch (err) {
    console.error(`❌❌❌ LINEUPS: ERROR fetching lineup!`);
    console.error(`   🆔 Match ID: ${match.match_id}`);
    console.error(`   🔥 Error: ${err.message}`);
    console.error(`   📍 URL: ${err.config?.url || 'N/A'}`);
    console.error(`   📊 Response status: ${err.response?.status || 'N/A'}`);
    console.error(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    // Even on API error, create a basic empty document
    if (err.response && err.response.status === 404) {
      console.log(`ℹ️ℹ️ℹ️ LINEUPS: Match not found in API (404)`);
      console.log(`   🆔 Match ID: ${match.match_id}`);
      console.log(`   🛠️  Creating empty document as fallback...`);

      try {
        const emptyLineupDoc = {
          match_id: match.match_id,
          competition_id: match.competition_id || '',
          season_id: match.season_id || '',
          home_team: {
            team_id: match.home_team_id || null,
            team_name: match.home_team_name || '',
            formation: '',
            coach: {
              coach_id: null,
              coach_name: '',
            },
            startingXI: [],
            substitutes: [],
          },
          away_team: {
            team_id: match.away_team_id || null,
            team_name: match.away_team_name || '',
            formation: '',
            coach: {
              coach_id: null,
              coach_name: '',
            },
            startingXI: [],
            substitutes: [],
          },
          provider: null,
          type: null,
          confirmed: false,
          last_checked: NOW(),
        };

        const result = await MatchLineup.findOneAndUpdate(
          { match_id: match.match_id },
          { $set: emptyLineupDoc },
          {
            upsert: true,
            new: true,
            runValidators: true,
          },
        );

        console.log(`✅✅✅ LINEUPS: Empty document created successfully`);
        console.log(`   🆔 Match ID: ${match.match_id}`);
        console.log(`   📝 Status: Fallback empty lineup saved`);
        console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        return result;
      } catch (saveErr) {
        console.error(`🔥🔥🔥 LINEUPS: CRITICAL - Failed to save empty document!`);
        console.error(`   🆔 Match ID: ${match.match_id}`);
        console.error(`   🔥 Error: ${saveErr.message}`);
        console.error(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      }
    }

    return null;
  }
}

// --- Process lineup for one watchlist entry ---
async function processWatchEntry(watch) {
  console.log(`\n🔍🔍🔍 LINEUPS: Processing watchlist entry...`);
  console.log(`   🆔 Match ID: ${watch.match_id}`);
  console.log(`   📅 Start time: ${new Date(watch.startTimestamp * 1000).toISOString()}`);
  console.log(`   🔄 Active: ${watch.active ? '✅ Yes' : '❌ No'}`);
  console.log(`   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

  // Get match details
  const existingMatch = await Match.findOne({ match_id: watch.match_id });
  if (!existingMatch) {
    console.log(`⚠️⚠️⚠️ LINEUPS: Match not found in database!`);
    console.log(`   🆔 Match ID: ${watch.match_id}`);
    console.log(`   ❌ Skipping this match`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    return { success: false, reason: 'Match not found' };
  }

  console.log(`⚽⚽⚽ LINEUPS: Match found!`);
  console.log(`   🏆 ${existingMatch.home_team_name} 🆚 ${existingMatch.away_team_name}`);
  console.log(`   🏷️ Status: ${existingMatch.status_type}`);
  console.log(`   🏆 Competition: ${existingMatch.competition_name || 'N/A'}`);
  console.log(`   📍 Round: ${existingMatch.round || 'N/A'}`);

  // Check if we should fetch lineup
  const checkResult = shouldFetchLineup(existingMatch, watch);
  if (!checkResult.shouldFetch) {
    console.log(`⏭️⏭️⏭️ LINEUPS: Skipping this match`);
    console.log(`   📋 Reason: ${checkResult.reason}`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    return { success: false, reason: checkResult.reason };
  }

  console.log(`✅✅✅ LINEUPS: Proceeding with lineup fetch`);
  console.log(`   📋 Reason: ${checkResult.reason}`);
  console.log(`   🚀 Starting lineup fetch process...`);

  // Fetch and save lineup
  const lineupResult = await fetchAndSaveLineup(existingMatch);

  if (lineupResult) {
    // Check if match is finished and we're past the scraping window
    const now = NOW();
    const timeSinceStart = now - existingMatch.startTimestamp;

    if (
      existingMatch.status_type === 'finished' ||
      timeSinceStart > MINUTES_TO_SECONDS(LINEUP_SCRAPE_WINDOW_MINUTES)
    ) {
      // Update watchlist to stop polling for this match's lineup
      await MatchWatchList.findOneAndUpdate(
        { match_id: watch.match_id },
        {
          $set: {
            lineup_checked: true,
            last_lineup_check: NOW(),
          },
        },
      );
      console.log(`🏁🏁🏁 LINEUPS: Lineup scraping COMPLETE for this match`);
      console.log(`   🆔 Match ID: ${watch.match_id}`);
      console.log(`   📝 Status: Watchlist updated (lineup_checked: true)`);
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    }
    return { success: true, lineup: lineupResult };
  } else {
    // Update last checked timestamp
    await MatchWatchList.findOneAndUpdate(
      { match_id: watch.match_id },
      { $set: { last_lineup_check: NOW() } },
    );
    console.log(`⚠️⚠️⚠️ LINEUPS: No lineup found for this match`);
    console.log(`   🆔 Match ID: ${watch.match_id}`);
    console.log(`   📝 Updated last_checked timestamp`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    return { success: false, reason: 'No lineup found' };
  }
}

// --- Main polling job ---
async function pollLineupsOnce() {
  console.log(`\n🔔🔔🔔 LINEUPS: JOB TRIGGERED 🔔🔔🔔`);
  console.log(`   📅 Time: ${new Date().toISOString()}`);
  console.log(`   ⏰ Local: ${new Date().toLocaleString()}`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  const now = NOW();

  try {
    console.log(`🔍🔍🔍 LINEUPS: Searching for matches...`);
    console.log(`   📊 Criteria:`);
    console.log(`   • ✅ Active: true`);
    console.log(`   • ⏰ Started within last ${LINEUP_SCRAPE_WINDOW_MINUTES} minutes`);
    console.log(`   • 🕐 Current timestamp: ${now}`);

    // Find matches in watchlist that are active and within the lineup scraping window
    const watchListMatches = await MatchWatchList.find({
      active: true,
      // Only check matches that have started
      startTimestamp: { $lte: now },
      // Only check matches within 140 minutes of start
      startTimestamp: {
        $gte: now - MINUTES_TO_SECONDS(LINEUP_SCRAPE_WINDOW_MINUTES),
      },
      // Optional: filter out matches that already have lineup checked
      // lineup_checked: { $ne: true }
    });

    console.log(`📋📋📋 LINEUPS: Search results`);
    console.log(`   ✅ Found: ${watchListMatches.length} matches eligible for lineup check`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    if (watchListMatches.length === 0) {
      console.log(`ℹ️ℹ️ℹ️ LINEUPS: No matches need lineup check at this time.`);
      console.log(`   💤 Waiting for next scheduled run...`);
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      return;
    }

    console.log(`🔁🔁🔁 LINEUPS: Starting parallel processing...`);
    console.log(`   📊 Processing ${watchListMatches.length} matches in parallel`);
    console.log(`   ⚡ Using Promise.allSettled()`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    const results = await Promise.allSettled(
      watchListMatches.map(async (watch) => {
        return await processWatchEntry(watch);
      }),
    );

    // Calculate statistics
    const successful = results.filter(
      (r) => r.status === 'fulfilled' && r.value?.success,
    ).length;
    const failed = results.filter((r) => r.status === 'rejected').length;
    const noLineup = results.filter(
      (r) => r.status === 'fulfilled' && !r.value?.success,
    ).length;
    const lineupsFound = results.filter(
      (r) => r.status === 'fulfilled' && r.value?.success && r.value?.lineup,
    ).length;

    console.log(`\n📊📊📊 LINEUPS: POLL CYCLE COMPLETE 📊📊📊`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`   📈 STATISTICS:`);
    console.log(`   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`   ✅✅✅ Lineups found: ${lineupsFound}`);
    console.log(`   ✅✅ Successful checks: ${successful}`);
    console.log(`   ❌❌❌ Failed: ${failed}`);
    console.log(`   ⚠️⚠️ No lineup: ${noLineup}`);
    console.log(`   📋📋 Total processed: ${watchListMatches.length}`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`   🎯 SUCCESS RATE: ${Math.round((successful / watchListMatches.length) * 100)}%`);
    console.log(`   📊 LINEUP FOUND RATE: ${Math.round((lineupsFound / watchListMatches.length) * 100)}%`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`⏰ Next run in 15 minutes...`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
  } catch (err) {
    console.error(`❌❌❌ LINEUPS: MASTER ERROR in pollLineupsOnce ❌❌❌`);
    console.error(`   🔥 Error: ${err.message}`);
    console.error(`   📍 Stack trace: ${err.stack}`);
    console.error(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  }
}

// --- AUTO-START: Schedule and run immediately ---
console.log('⏰⏰⏰ LINEUPS: Setting up cron schedule...');
cron.schedule(POLL_INTERVAL_CRON, pollLineupsOnce);
console.log(`✅✅✅ LINEUPS: Cron scheduled successfully!`);
console.log(`   ⏰ Schedule: ${POLL_INTERVAL_CRON}`);
console.log(`   📅 Next runs: Every 15 minutes`);
console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

console.log(`⏳⏳⏳ LINEUPS: Scraping window configured`);
console.log(`   ⏰ Duration: ${LINEUP_SCRAPE_WINDOW_MINUTES} minutes after match start`);
console.log(`   📊 Matches: Live matches + ${LINEUP_SCRAPE_WINDOW_MINUTES} minutes post-match`);
console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

// Run immediately on startup (delayed to let DB connect)
console.log('🚀🚀🚀 LINEUPS: Running initial poll on startup...');
console.log(`   ⏰ Delay: 7 seconds for services to initialize`);
console.log(`   🔄 Will run once after delay, then every 15 minutes`);
console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

setTimeout(() => {
  console.log(`⏰⏰⏰ LINEUPS: Startup delay complete, starting initial poll...`);
  pollLineupsOnce().catch((e) => {
    console.error('🔥🔥🔥 LINEUPS: STARTUP POLL ERROR!');
    console.error(`   🔥 Error: ${e.message}`);
    console.error(`   📍 Stack trace: ${e.stack}`);
    console.error(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  });
}, 7000); // Delay 7 seconds to let other services initialize

console.log('🎯🎯🎯 LINEUPS: Job initialization COMPLETE!');
console.log(`   ✅ Cron: Scheduled`);
console.log(`   ✅ Startup: Delayed poll scheduled`);
console.log(`   ✅ Ready: System is active`);
console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

// Keep the process alive if this is the only job
if (require.main === module) {
  console.log('🔄🔄🔄 LINEUPS: Running as standalone script...');
  console.log('   ⚡ Process will stay alive indefinitely');
  console.log('   🛑 Use Ctrl+C to stop the process');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  // Keep the process alive
  setInterval(() => {
    // Heartbeat every minute
    const now = new Date();
    if (now.getSeconds() === 0) {
      console.log(`💓 LINEUPS: Heartbeat - ${now.toISOString()}`);
    }
  }, 1000);
}

module.exports = {
  pollLineupsOnce,
  fetchAndSaveLineup,
  shouldFetchLineup,
  processWatchEntry,
};