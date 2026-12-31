const cron = require('node-cron');
const axios = require('axios');
const { TVBroadcast } = require('../../../models/football/events/channels.model');
const { Match } = require('../../../models/football/events/event.model');
const {
  MatchWatchList,
} = require('../../../models/football/watchlist/event-watchlist.model');

const DEBUG = false;
const DAYS_AHEAD = 8; // Look for matches happening in 6-8 days
const NOW = () => Math.floor(Date.now() / 1000);
const DAYS_TO_SECONDS = (days) => days * 86400;

console.log('🚀 TV CRON: Starting initialization...');

// --- Find matches that will be played in 6-8 days ---
async function getUpcomingMatches() {
  try {
    const now = NOW();
    const minTimestamp = now + DAYS_TO_SECONDS(6); // 6 days from now
    const maxTimestamp = now + DAYS_TO_SECONDS(DAYS_AHEAD); // 8 days from now

    console.log(
      `🔍 TV: Looking for matches between ${new Date(minTimestamp * 1000).toISOString()} and ${new Date(maxTimestamp * 1000).toISOString()}`,
    );

    // Find matches in the future window
    const upcomingMatches = await Match.find({
      startTimestamp: {
        $gte: minTimestamp,
        $lte: maxTimestamp,
      },
    }).lean();

    console.log(
      `📋 TV: Found ${upcomingMatches.length} matches in the 6-8 day window`,
    );

    // Also check watchlist for active matches in this window
    const watchlistMatches = await MatchWatchList.find({
      active: true,
      startTimestamp: {
        $gte: minTimestamp,
        $lte: maxTimestamp,
      },
    }).lean();

    console.log(
      `📺 TV: Found ${watchlistMatches.length} watchlist matches in the window`,
    );

    // Combine and deduplicate matches
    const allMatchIds = new Set();
    const allMatches = [];

    upcomingMatches.forEach((match) => {
      if (!allMatchIds.has(match.match_id)) {
        allMatchIds.add(match.match_id);
        allMatches.push(match);
      }
    });

    watchlistMatches.forEach((watch) => {
      if (!allMatchIds.has(watch.match_id)) {
        allMatchIds.add(watch.match_id);
        // Get full match data for watchlist entries
        allMatches.push({
          match_id: watch.match_id,
          startTimestamp: watch.startTimestamp,
          home_team_name: 'Unknown', // Placeholder
          away_team_name: 'Unknown', // Placeholder
        });
      }
    });

    return allMatches;
  } catch (err) {
    console.error('❌ TV: Error finding upcoming matches:', err.message);
    return [];
  }
}

// --- Extract Ghana TV data from API response ---
function extractGhanaData(apiData) {
  if (!apiData || !apiData.countries || !Array.isArray(apiData.countries)) {
    return {
      broadcast_by_country: new Map(),
      countries_list: [],
    };
  }

  // Find Ghana in the countries list
  const ghanaData = apiData.countries.find(
    (country) => country.country_code === 'GH' || country.name === 'Ghana',
  );

  const broadcastMap = new Map();
  const countriesList = [];

  if (ghanaData && ghanaData.tv_names && ghanaData.tv_names.length > 0) {
    // Add Ghana to the map
    broadcastMap.set('GH', ghanaData.tv_names);

    // Add to countries list
    countriesList.push({
      code: 'GH',
      name: 'Ghana',
      channels: ghanaData.tv_names,
    });

    console.log(
      `🇬🇭 TV: Found ${ghanaData.tv_names.length} channels for Ghana: ${ghanaData.tv_names.join(', ')}`,
    );
  } else {
    console.log(`🇬🇭 TV: No TV channels found for Ghana`);
  }

  return {
    broadcast_by_country: broadcastMap,
    countries_list: countriesList,
  };
}

// --- Fetch + save TV data for one match ---
async function fetchAndSaveTVData(match) {
  console.log(`🔍 TV: Processing match ${match.match_id}...`);

  try {
    const url = `https://api.unik8s.com/api/v1/football/event/${encodeURIComponent(
      match.match_id,
    )}/tv?language=en`;

    console.log(`🌐 TV: Calling API: ${url}`);

    const res = await axios.get(url, { timeout: 15_000 });
    console.log(`📥 TV: API Response status: ${res.status}`);

    const apiData = res.data?.data;

    // ALWAYS create a TV document, even if API returns no data
    let tvDocData;

    if (apiData) {
      console.log(`📊 TV: Received TV data for match ${match.match_id}`);
      tvDocData = extractGhanaData(apiData);
    } else {
      console.log(
        `⚠️ TV: No data in API response for match ${match.match_id}, creating empty document`,
      );
      tvDocData = {
        broadcast_by_country: new Map(),
        countries_list: [],
      };
    }

    // Create the document matching your schema
    const tvDoc = {
      sport_event_id: match.match_id,
      broadcast_by_country: tvDocData.broadcast_by_country,
      countries_list: tvDocData.countries_list,
      last_checked: NOW(),
    };

    console.log(`💾 TV: Saving TV data for match ${match.match_id}...`);

    // Check if TV data already exists
    const existingTV = await TVBroadcast.findOne({
      sport_event_id: match.match_id,
    });

    let result;
    if (existingTV) {
      // Update existing TV data
      result = await TVBroadcast.findOneAndUpdate(
        { sport_event_id: match.match_id },
        { $set: tvDoc },
        {
          new: true,
          runValidators: true,
        },
      );
      console.log(
        `✅ TV: Updated existing TV data for match ${match.match_id}`,
      );
    } else {
      // Create new TV data
      result = new TVBroadcast(tvDoc);
      await result.save();
      console.log(`✅ TV: Created new TV data for match ${match.match_id}`);
    }

    // Log details about Ghana channels if available
    if (tvDocData.countries_list.length > 0) {
      const ghanaInfo = tvDocData.countries_list.find((c) => c.code === 'GH');
      if (ghanaInfo) {
        console.log(
          `   🇬🇭 Ghana channels: ${ghanaInfo.channels.length > 0 ? ghanaInfo.channels.join(', ') : 'None'}`,
        );
      }
    } else {
      console.log(`   🇬🇭 Ghana: No channels available`);
    }

    console.log(`📁 TV: Saved with ID: ${result._id}`);
    return result;
  } catch (err) {
    console.error(`❌ TV: Error with match ${match.match_id}:`, err.message);

    // Even on API error, create a basic empty document
    if (err.response && err.response.status === 404) {
      console.log(
        `ℹ️ TV: Match ${match.match_id} not found in TV API, creating empty document`,
      );

      try {
        const emptyTVDoc = {
          sport_event_id: match.match_id,
          broadcast_by_country: new Map(),
          countries_list: [],
          last_checked: NOW(),
        };

        const result = await TVBroadcast.findOneAndUpdate(
          { sport_event_id: match.match_id },
          { $set: emptyTVDoc },
          {
            upsert: true,
            new: true,
            runValidators: true,
          },
        );

        console.log(
          `✅ TV: Created empty TV document for match ${match.match_id} (API 404)`,
        );
        return result;
      } catch (saveErr) {
        console.error(`🔥 TV: Failed to save empty document:`, saveErr.message);
      }
    } else if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      console.log(`⏱️ TV: API timeout for match ${match.match_id}`);
    }

    return null;
  }
}

// --- Main TV scraping job ---
async function runTVScrapersOnce() {
  console.log(`\n🔔 TV: Job triggered at ${new Date().toISOString()}`);

  try {
    // Get matches happening in 6-8 days
    const upcomingMatches = await getUpcomingMatches();

    if (upcomingMatches.length === 0) {
      console.log('ℹ️ TV: No matches found in the 6-8 day window.');
      return;
    }

    console.log(
      `🔁 TV: Scraping TV data for ${upcomingMatches.length} upcoming matches...`,
    );

    // Process all matches in parallel with error handling
    const results = await Promise.allSettled(
      upcomingMatches.map(async (match) => {
        console.log(
          `\n📅 TV: Processing ${match.home_team_name || 'Unknown'} vs ${match.away_team_name || 'Unknown'}`,
        );
        console.log(`   🆔 Match ID: ${match.match_id}`);
        console.log(
          `   ⏰ Start: ${match.startTimestamp ? new Date(match.startTimestamp * 1000).toISOString() : 'N/A'}`,
        );

        return await fetchAndSaveTVData(match);
      }),
    );

    // Calculate statistics
    const successful = results.filter(
      (r) => r.status === 'fulfilled' && r.value,
    ).length;
    const failed = results.filter((r) => r.status === 'rejected').length;
    const created = results.filter(
      (r) => r.status === 'fulfilled' && r.value && !r.value._id, // New documents
    ).length;
    const updated = results.filter(
      (r) => r.status === 'fulfilled' && r.value && r.value._id, // Updated documents
    ).length;

    // Count matches with Ghana channels
    const matchesWithGhanaData = results.filter(
      (r) =>
        r.status === 'fulfilled' &&
        r.value &&
        r.value.countries_list &&
        r.value.countries_list.some(
          (c) => c.code === 'GH' && c.channels.length > 0,
        ),
    ).length;

    console.log(`\n📊 TV: Scraping cycle complete`);
    console.log(`   ✅ Successful: ${successful}`);
    console.log(`   📝 Created: ${created}`);
    console.log(`   🔄 Updated: ${updated}`);
    console.log(`   ❌ Failed: ${failed}`);
    console.log(`   🇬🇭 With Ghana channels: ${matchesWithGhanaData}`);
    console.log(`   📋 Total processed: ${upcomingMatches.length}`);
  } catch (err) {
    console.error('❌ TV: runTVScrapersOnce error:', err.message);
    console.error('❌ TV: Stack trace:', err.stack);
  }
}

// --- Schedule to run daily at 12 AM GMT ---
console.log('⏰ TV: Setting up cron schedule...');
// Runs at 12:00 AM GMT every day (0 0 * * *)
cron.schedule('0 0 * * *', runTVScrapersOnce);
console.log('✅ TV: Cron scheduled to run daily at 12:00 AM GMT');
console.log(`📅 TV: Will look for matches happening in 6-8 days from now`);
console.log(`🇬🇭 TV: Will extract and save only Ghana TV channel data`);

// Run immediately on startup (delayed to let DB connect)
console.log('🚀 TV: Running initial scrape on startup...');
setTimeout(() => {
  runTVScrapersOnce().catch((e) => {
    console.error('🔥 TV: Startup scrape error:', e.message);
    console.error('🔥 TV: Startup error stack:', e.stack);
  });
}, 10000); // Delay 10 seconds to let other services initialize

console.log('🎯 TV: Job initialization complete - will auto-start');

// Keep the process alive if this is the only job
if (require.main === module) {
  console.log('🔄 TV: Running as standalone script, keeping process alive...');
  // Keep the process alive
  setInterval(() => {}, 1000);
}

module.exports = {
  runTVScrapersOnce,
  fetchAndSaveTVData,
  getUpcomingMatches,
  extractGhanaData,
};
