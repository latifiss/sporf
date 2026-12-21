// jobs/highlightJob.js
const cron = require('node-cron');
const axios = require('axios');
const Highlight = require('../../../../models/football/events/highlights/highlights.model');
const {
  MatchWatchList,
} = require('../../../../models/football/events/eventWatchList.model');
const { Match } = require('../../../../models/football/events/event.model');

const POLL_INTERVAL_CRON = '*/30 * * * *'; // every 30 minutes
const HIGHLIGHT_DELAY_MINUTES = 150; // Start checking 150 minutes after match start
const MAX_ATTEMPTS_DAYS = 3; // Stop trying after 3 days if no highlights found
const NOW = () => Math.floor(Date.now() / 1000);
const MINUTES_TO_SECONDS = (minutes) => minutes * 60;
const HOURS_TO_SECONDS = (hours) => hours * 3600;
const DAYS_TO_SECONDS = (days) => days * 86400;

console.log('🚀 HIGHLIGHT CRON: Starting initialization...');

// --- Check if we should fetch highlights for a match ---
function shouldFetchHighlights(match, watchEntry) {
  const now = NOW();

  // If match hasn't started yet
  if (!match.startTimestamp || match.startTimestamp > now) {
    return { shouldFetch: false, reason: 'Match not started yet' };
  }

  // Calculate time since match started
  const timeSinceStart = now - match.startTimestamp;

  // Check if 90 minutes have passed since match start
  if (timeSinceStart < MINUTES_TO_SECONDS(HIGHLIGHT_DELAY_MINUTES)) {
    const minutesLeft = Math.ceil(
      (MINUTES_TO_SECONDS(HIGHLIGHT_DELAY_MINUTES) - timeSinceStart) / 60,
    );
    return {
      shouldFetch: false,
      reason: `Waiting ${minutesLeft} more minutes (90min delay)`,
      minutesLeft,
    };
  }

  // Check if match is too old (more than 3 days since start)
  if (timeSinceStart > DAYS_TO_SECONDS(MAX_ATTEMPTS_DAYS)) {
    return {
      shouldFetch: false,
      reason: `Match too old (${Math.floor(timeSinceStart / 86400)} days old)`,
    };
  }

  // Check if highlights already exist for this match
  return { shouldFetch: true, reason: 'Match eligible for highlights check' };
}

// --- Fetch + save one match's highlights ---
async function fetchAndSaveHighlights(match) {
  console.log(`🔍 HIGHLIGHT: Processing match ${match.match_id}...`);

  try {
    const url = `https://api.unik8s.com/api/v1/football/event/${encodeURIComponent(
      match.match_id,
    )}/highlight`;

    console.log(`🌐 HIGHLIGHT: Calling API: ${url}`);

    const res = await axios.get(url, { timeout: 15_000 });
    console.log(`📥 HIGHLIGHT: API Response status: ${res.status}`);

    const apiData = res.data?.data;

    if (!apiData) {
      console.log(
        `⚠️ HIGHLIGHT: No data in API response for match ${match.match_id}`,
      );
      return null;
    }

    console.log(
      `📊 HIGHLIGHT: Received highlight data for match ${match.match_id}`,
    );
    console.log(`   📺 Title: ${apiData.title}`);
    console.log(`   📝 Subtitle: ${apiData.subtitle}`);
    console.log(`   🌐 Locale: ${apiData.locale}`);
    console.log(`   🆔 Highlight ID: ${apiData.id}`);

    // Extract English locale data if available
    const enLocaleData = apiData.locales?.EN || {};

    // Create highlight document
    const highlightDoc = {
      id: apiData.id,
      title: apiData.title || '',
      subtitle: apiData.subtitle || '',
      url: apiData.url || '',
      thumbnail_url: apiData.thumbnail_url || '',
      sport_event_id: apiData.sport_event_id || match.match_id,
      locale: apiData.locale || 'EN',
      en_title: enLocaleData.title || apiData.title || '',
      en_subtitle: enLocaleData.subtitle || apiData.subtitle || '',
      en_url: enLocaleData.url || apiData.url || '',
      last_checked: NOW(),
    };

    console.log(
      `💾 HIGHLIGHT: Saving highlight for match ${match.match_id}...`,
    );

    // Check if highlight already exists
    const existingHighlight = await Highlight.findOne({
      sport_event_id: match.match_id,
    });

    let result;
    if (existingHighlight) {
      // Update existing highlight
      result = await Highlight.findByIdAndUpdate(
        existingHighlight._id,
        { $set: highlightDoc },
        {
          new: true,
          runValidators: true,
        },
      );
      console.log(
        `✅ HIGHLIGHT: Updated existing highlight for match ${match.match_id}`,
      );
    } else {
      // Create new highlight
      result = new Highlight(highlightDoc);
      await result.save();
      console.log(
        `✅ HIGHLIGHT: Created new highlight for match ${match.match_id}`,
      );
    }

    console.log(`📁 HIGHLIGHT: Saved with ID: ${result._id}`);
    return result;
  } catch (err) {
    console.error(
      `❌ HIGHLIGHT: Error with match ${match.match_id}:`,
      err.message,
    );

    if (err.response) {
      console.error(`❌ HIGHLIGHT: API Error - Status: ${err.response.status}`);
      if (err.response.status === 404) {
        console.log(
          `ℹ️ HIGHLIGHT: No highlights found for match ${match.match_id} (API 404)`,
        );
      }
    }

    return null;
  }
}

// --- Process highlights for one watchlist entry ---
async function processWatchEntry(watch) {
  console.log(
    `\n🔍 HIGHLIGHT: Processing watchlist entry for match ${watch.match_id}...`,
  );
  console.log(
    `   📅 Start time: ${new Date(watch.startTimestamp * 1000).toISOString()}`,
  );
  console.log(`   🔄 Active: ${watch.active}`);

  // Get match details
  const existingMatch = await Match.findOne({ match_id: watch.match_id });
  if (!existingMatch) {
    console.log(
      `⚠️ HIGHLIGHT: Match ${watch.match_id} not found in matches collection`,
    );
    return { success: false, reason: 'Match not found' };
  }

  console.log(
    `⚽ HIGHLIGHT: Found match: ${existingMatch.home_team_name} vs ${existingMatch.away_team_name}`,
  );
  console.log(`   🏷️ Status: ${existingMatch.status_type}`);

  // Check if we should fetch highlights
  const checkResult = shouldFetchHighlights(existingMatch, watch);
  if (!checkResult.shouldFetch) {
    console.log(`⏭️ HIGHLIGHT: Skipping - ${checkResult.reason}`);
    return { success: false, reason: checkResult.reason };
  }

  // Fetch and save highlights
  const highlightResult = await fetchAndSaveHighlights(existingMatch);

  if (highlightResult) {
    // Check if match is finished and we have highlights - can stop polling
    if (existingMatch.status_type === 'finished') {
      // Update watchlist to stop polling for this match
      await MatchWatchList.findOneAndUpdate(
        { match_id: watch.match_id },
        {
          $set: {
            active: false,
            highlights_found: true,
          },
        },
      );
      console.log(
        `🏁 HIGHLIGHT: Match finished and highlights found - stopped polling for ${watch.match_id}`,
      );
    }
    return { success: true, highlight: highlightResult };
  } else {
    // Update last checked timestamp
    await MatchWatchList.findOneAndUpdate(
      { match_id: watch.match_id },
      { $set: { last_highlight_check: NOW() } },
    );
    return { success: false, reason: 'No highlights found' };
  }
}

// --- Main polling job ---
async function pollHighlightsOnce() {
  console.log(`\n🔔 HIGHLIGHT: Job triggered at ${new Date().toISOString()}`);
  const now = NOW();

  try {
    console.log(`🔍 HIGHLIGHT: Looking for matches that need highlights...`);

    // Find matches in watchlist that are active and finished
    const watchListMatches = await MatchWatchList.find({
      active: true,
      // Only check matches that have started
      startTimestamp: {
        $lte: now - MINUTES_TO_SECONDS(HIGHLIGHT_DELAY_MINUTES),
      },
      // Don't check matches older than 3 days
      startTimestamp: { $gte: now - DAYS_TO_SECONDS(MAX_ATTEMPTS_DAYS) },
      // Optional: Only check finished matches for highlights
      // Uncomment if you only want highlights for finished matches
      // 'match_status': 'finished'
    });

    console.log(
      `📋 HIGHLIGHT: Found ${watchListMatches.length} matches eligible for highlights check`,
    );

    if (watchListMatches.length === 0) {
      console.log(
        'ℹ️ HIGHLIGHT: No matches need highlights check at this time.',
      );
      return;
    }

    console.log(
      `🔁 HIGHLIGHT: Checking highlights for ${watchListMatches.length} matches...`,
    );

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
    const noHighlights = results.filter(
      (r) => r.status === 'fulfilled' && !r.value?.success,
    ).length;
    const highlightsFound = results.filter(
      (r) => r.status === 'fulfilled' && r.value?.success && r.value?.highlight,
    ).length;

    console.log(`\n📊 HIGHLIGHT: Poll cycle complete`);
    console.log(`   ✅ Highlights found: ${highlightsFound}`);
    console.log(`   ✅ Successful checks: ${successful}`);
    console.log(`   ❌ Failed: ${failed}`);
    console.log(`   ⚠️ No highlights: ${noHighlights}`);
    console.log(`   📋 Total processed: ${watchListMatches.length}`);
  } catch (err) {
    console.error('❌ HIGHLIGHT: pollHighlightsOnce error:', err.message);
    console.error('❌ HIGHLIGHT: Stack trace:', err.stack);
  }
}

// --- AUTO-START: Schedule and run immediately ---
console.log('⏰ HIGHLIGHT: Setting up cron schedule...');
cron.schedule(POLL_INTERVAL_CRON, pollHighlightsOnce);
console.log(`✅ HIGHLIGHT: Cron scheduled to run every 30 minutes`);
console.log(`⏳ HIGHLIGHT: Will check matches 90 minutes after start time`);
console.log(
  `📅 HIGHLIGHT: Will stop checking after ${MAX_ATTEMPTS_DAYS} days if no highlights found`,
);

// Run immediately on startup (delayed to let DB connect)
console.log('🚀 HIGHLIGHT: Running initial poll on startup...');
setTimeout(() => {
  pollHighlightsOnce().catch((e) => {
    console.error('🔥 HIGHLIGHT: Startup poll error:', e.message);
    console.error('🔥 HIGHLIGHT: Startup error stack:', e.stack);
  });
}, 8000); // Delay 8 seconds to let other services initialize

console.log('🎯 HIGHLIGHT: Job initialization complete - will auto-start');

// Keep the process alive if this is the only job
if (require.main === module) {
  console.log(
    '🔄 HIGHLIGHT: Running as standalone script, keeping process alive...',
  );
  // Keep the process alive
  setInterval(() => {}, 1000);
}

module.exports = {
  pollHighlightsOnce,
  fetchAndSaveHighlights,
  shouldFetchHighlights,
  processWatchEntry,
};
