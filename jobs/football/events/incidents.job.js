const cron = require('node-cron');
const axios = require('axios');
const Incident = require('../../../models/football/events/eventIncidents.model');
const {
  MatchWatchList,
} = require('../../../models/football/events/eventWatchList.model');
const { Match } = require('../../../models/football/events/event.model');

const POLL_INTERVAL_CRON = '* * * * *'; // every 1 minute
const NOW = () => Math.floor(Date.now() / 1000);

console.log('🚀 INCIDENTS CRON: Starting initialization...');

// --- Fetch + save one match's incidents ---
async function fetchAndSaveIncidents(match) {
  console.log(`🔍 INCIDENTS: Processing match ${match.match_id}...`);

  try {
    const url = `https://api.uniscore.cc/api/v1/football/event/${encodeURIComponent(
      match.match_id,
    )}/incidents`;

    console.log(`🌐 INCIDENTS: Calling API: ${url}`);

    const res = await axios.get(url, { timeout: 10_000 });
    console.log(`📥 INCIDENTS: API Response status: ${res.status}`);

    const apiData = res.data?.data;

    // ALWAYS create incidentsDoc, even if apiData is empty or null
    let timeline = [];
    let corners = [];
    let cards = [];
    let goals = [];
    let has_event = false;
    let from_provider = 0;

    if (apiData) {
      console.log(
        `📊 INCIDENTS: Received data - incidents: ${apiData.incidents?.length || 0}, corners: ${apiData.corners?.length || 0}, cards: ${apiData.cards?.length || 0}, goals: ${apiData.goals?.length || 0}, has_event: ${apiData.has_event}, provider: ${apiData.from_provider}`,
      );

      // Process timeline incidents
      timeline = (apiData.incidents || []).map((incident) => ({
        text: incident.text || '',
        period: incident.period ?? 0,
        time: incident.time ?? 0,
        timeSec: incident.timeSec ?? null,
        incidentType: incident.incidentType || '',
        homeScore: incident.homeScore ?? null,
        awayScore: incident.awayScore ?? null,
        isHome: incident.isHome ?? null,
        player: incident.player
          ? {
              id: incident.player.id || '',
              name: incident.player.name || '',
              slug: incident.player.slug || '',
            }
          : undefined,
        assist1: incident.assist1
          ? {
              id: incident.assist1.id || '',
              name: incident.assist1.name || '',
              slug: incident.assist1.slug || '',
            }
          : undefined,
        incidentClass: incident.incidentClass || '',
        addedTime: incident.addedTime ?? null,
        length: incident.length ?? null,
        playerIn: incident.playerIn
          ? {
              id: incident.playerIn.id || '',
              name: incident.playerIn.name || '',
              slug: incident.playerIn.slug || '',
            }
          : undefined,
        playerOut: incident.playerOut
          ? {
              id: incident.playerOut.id || '',
              name: incident.playerOut.name || '',
              slug: incident.playerOut.slug || '',
            }
          : undefined,
        subReason: incident.subReason || '',
      }));

      // Process corners (filter out empty player entries)
      corners = (apiData.corners || [])
        .filter((corner) => corner.player && corner.player.id)
        .map((corner) => ({
          time: corner.time ?? 0,
          isHome: corner.isHome ?? null,
          player: {
            id: corner.player.id || '',
            name: corner.player.name || '',
            slug: corner.player.slug || '',
          },
        }));

      // Process cards
      cards = (apiData.cards || []).map((card) => ({
        time: card.time ?? 0,
        isHome: card.isHome ?? null,
        player: card.player
          ? {
              id: card.player.id || '',
              name: card.player.name || '',
              slug: card.player.slug || '',
            }
          : undefined,
        incidentClass: card.incidentClass || '',
      }));

      // Process goals
      goals = (apiData.goals || []).map((goal) => ({
        time: goal.time ?? 0,
        isHome: goal.isHome ?? null,
        player: goal.player
          ? {
              id: goal.player.id || '',
              name: goal.player.name || '',
              slug: goal.player.slug || '',
            }
          : undefined,
        assist1: goal.assist1
          ? {
              id: goal.assist1.id || '',
              name: goal.assist1.name || '',
              slug: goal.assist1.slug || '',
            }
          : undefined,
        incidentClass: goal.incidentClass || '',
      }));

      has_event = apiData.has_event || false;
      from_provider = apiData.from_provider || 0;
    } else {
      console.log(
        `⚠️ INCIDENTS: No data in API response for match ${match.match_id}, creating empty document`,
      );
    }

    // Create the document matching your schema - ALWAYS created
    const incidentsDoc = {
      match_id: match.match_id,
      timeline,
      corners,
      cards,
      goals,
      has_event,
      from_provider,
      updated_at: NOW(),
    };

    console.log(`💾 INCIDENTS: Saving document for match ${match.match_id}...`);

    // Simple and reliable upsert method - ALWAYS save
    const result = await Incident.findOneAndUpdate(
      { match_id: match.match_id },
      { $set: incidentsDoc },
      {
        upsert: true,
        new: true,
        runValidators: true,
      },
    );

    console.log(`✅ INCIDENTS: Successfully saved for match ${match.match_id}`);
    console.log(`   📊 Timeline events: ${result.timeline?.length || 0}`);
    console.log(`   ⚽ Goals: ${result.goals?.length || 0}`);
    console.log(`   🟨 Cards: ${result.cards?.length || 0}`);
    console.log(`   🚩 Corners: ${result.corners?.length || 0}`);
    console.log(`   🔍 Has event: ${result.has_event}`);
    console.log(`   📡 Provider: ${result.from_provider}`);
    console.log(
      `   📅 Updated at: ${new Date(result.updated_at * 1000).toISOString()}`,
    );

    return result;
  } catch (err) {
    console.error(
      `❌ INCIDENTS: Error with match ${match.match_id}:`,
      err.message,
    );

    // Even on API error, create a basic document
    if (err.response && err.response.status === 404) {
      console.log(
        `ℹ️ INCIDENTS: Match ${match.match_id} not found in API, creating empty document`,
      );

      try {
        const emptyIncidentsDoc = {
          match_id: match.match_id,
          timeline: [],
          corners: [],
          cards: [],
          goals: [],
          has_event: false,
          from_provider: 0,
          updated_at: NOW(),
        };

        const result = await Incident.findOneAndUpdate(
          { match_id: match.match_id },
          { $set: emptyIncidentsDoc },
          {
            upsert: true,
            new: true,
            runValidators: true,
          },
        );

        console.log(
          `✅ INCIDENTS: Created empty document for match ${match.match_id} (API 404)`,
        );
        return result;
      } catch (saveErr) {
        console.error(
          `🔥 INCIDENTS: Failed to save empty document:`,
          saveErr.message,
        );
      }
    } else if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      console.log(
        `⏱️ INCIDENTS: API timeout for match ${match.match_id}, updating timestamp only`,
      );

      try {
        // Just update the timestamp to show we tried
        const result = await Incident.findOneAndUpdate(
          { match_id: match.match_id },
          {
            $set: {
              updated_at: NOW(),
              has_event: false,
            },
          },
          {
            upsert: false, // Don't create new if doesn't exist
            new: true,
          },
        );

        if (result) {
          console.log(
            `✅ INCIDENTS: Updated timestamp for existing match ${match.match_id}`,
          );
          return result;
        }
      } catch (updateErr) {
        console.error(
          `🔥 INCIDENTS: Failed to update timestamp:`,
          updateErr.message,
        );
      }
    }

    return null;
  }
}

// --- Main polling job ---
async function pollIncidentsOnce() {
  console.log(`\n🔔 INCIDENTS: Job triggered at ${new Date().toISOString()}`);
  const now = NOW();

  try {
    console.log(`🔍 INCIDENTS: Looking for active matches in watchlist...`);

    // Find matches in the watchlist that are active & starting soon/already started
    const watchListMatches = await MatchWatchList.find({
      active: true,
      startTimestamp: { $lte: now + 300 },
    });

    console.log(
      `📋 INCIDENTS: Found ${watchListMatches.length} matches in watchlist`,
    );

    if (watchListMatches.length === 0) {
      console.log('ℹ️ INCIDENTS: No watchlist matches for incidents.');
      return;
    }

    console.log(
      `🔁 INCIDENTS: Polling incidents for ${watchListMatches.length} matches...`,
    );

    const results = await Promise.allSettled(
      watchListMatches.map(async (watch) => {
        console.log(
          `\n🔍 INCIDENTS: Processing watchlist entry for match ${watch.match_id}...`,
        );
        console.log(
          `   📅 Start time: ${new Date(watch.startTimestamp * 1000).toISOString()}`,
        );
        console.log(`   🔄 Active: ${watch.active}`);

        const existingMatch = await Match.findOne({ match_id: watch.match_id });
        if (!existingMatch) {
          console.log(
            `⚠️ INCIDENTS: Match ${watch.match_id} not found in matches collection`,
          );
          return null;
        }

        console.log(
          `⚽ INCIDENTS: Found match: ${existingMatch.home_team_name} vs ${existingMatch.away_team_name}`,
        );
        console.log(`   🏷️ Status: ${existingMatch.status_type}`);
        console.log(
          `   ⏰ Start: ${existingMatch.startTimestamp ? new Date(existingMatch.startTimestamp * 1000).toISOString() : 'N/A'}`,
        );

        const result = await fetchAndSaveIncidents(existingMatch);

        // Stop watching if match finished
        if (existingMatch.status_type === 'finished') {
          await MatchWatchList.findOneAndUpdate(
            { match_id: watch.match_id },
            { active: false },
          );
          console.log(
            `🏁 INCIDENTS: Match ${match.match_id} finished — removed from incidents watchlist.`,
          );
        }

        return result;
      }),
    );

    // Log results summary
    const successful = results.filter(
      (r) => r.status === 'fulfilled' && r.value,
    ).length;
    const failed = results.filter((r) => r.status === 'rejected').length;
    const skipped = results.filter(
      (r) => r.status === 'fulfilled' && !r.value,
    ).length;

    console.log(`\n📊 INCIDENTS: Poll cycle complete`);
    console.log(`   ✅ Successful: ${successful}`);
    console.log(`   ❌ Failed: ${failed}`);
    console.log(`   ⏭️ Skipped: ${skipped}`);
    console.log(`   📋 Total processed: ${watchListMatches.length}`);
  } catch (err) {
    console.error('❌ INCIDENTS: pollIncidentsOnce error:', err.message);
    console.error('❌ INCIDENTS: Stack trace:', err.stack);
  }
}

// --- AUTO-START: Schedule and run immediately ---
console.log('⏰ INCIDENTS: Setting up cron schedule...');
cron.schedule(POLL_INTERVAL_CRON, pollIncidentsOnce);
console.log('✅ INCIDENTS: Cron scheduled to run every minute');

// Run immediately on startup (delayed to let DB connect)
console.log('🚀 INCIDENTS: Running initial poll on startup...');
setTimeout(() => {
  pollIncidentsOnce().catch((e) => {
    console.error('🔥 INCIDENTS: Startup poll error:', e.message);
    console.error('🔥 INCIDENTS: Startup error stack:', e.stack);
  });
}, 5000); // Delay 5 seconds to let other services initialize

console.log('🎯 INCIDENTS: Job initialization complete - will auto-start');

// Keep the process alive if this is the only job
if (require.main === module) {
  console.log(
    '🔄 INCIDENTS: Running as standalone script, keeping process alive...',
  );
  // Keep the process alive
  setInterval(() => {}, 1000);
}

module.exports = { pollIncidentsOnce, fetchAndSaveIncidents };
