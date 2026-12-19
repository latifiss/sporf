// jobs/matchesJob.js
const cron = require('node-cron');
const matchesIndex = require('../../scripts/football/matches/index');
const { Match } = require('../../models/football/match.model');
const {
  MatchWatchList,
} = require('../../models/football/matchWatchList.model');

const DEBUG = false;

// Config
const LOOKAHEAD_WINDOW_SECONDS = 60 * 60; // 1 hour
const START_LIVE_DELAY_SECONDS = 5 * 60; // start scraping 5 min before

async function runScrapersOnce() {
  console.log('🔄 Running global matches scrapers...');
  for (const scraper of matchesIndex) {
    try {
      const data = await scraper();
      if (!data || !Array.isArray(data.matches) || data.matches.length === 0) {
        console.log('⚠️ Scraper returned no matches, skipping.');
        continue;
      }

      for (const mm of data.matches) {
        try {
          const startTimestamp = mm.startTimestamp
            ? Number(mm.startTimestamp)
            : null;

          // ✅ Use the match_id from raw API (DO NOT generate)
          const match_id =
            mm.match_id ?? mm.event_id ?? mm.api_event_id ?? null;
          if (!match_id) {
            console.warn('⚠️ Skipping match with no match_id:', mm);
            continue;
          }

          // ✅ Skip if a duplicate match with this match_id already exists
          const existingMatch = await Match.findOne({ match_id }).lean();
          if (existingMatch && existingMatch._id) {
            if (DEBUG)
              console.log(`⏩ Skipping duplicate match_id: ${match_id}`);
            continue;
          }

          const start_live_at = startTimestamp
            ? startTimestamp -
              (LOOKAHEAD_WINDOW_SECONDS - START_LIVE_DELAY_SECONDS)
            : null;

          const doc = {
            competition_name: mm.competition_name || '',
            competition_id: mm.competition_id ?? null,
            round: mm.round ?? '',
            status_code: mm.status_code ?? 0,
            status_description: mm.status_description || 'not_started',
            status_type: mm.status_type || mm.status || 'not_started',
            winner_code: mm.winner_code ?? mm.winnerCode ?? null,
            venue_name: mm.venue_name || '',
            venue_city: mm.venue_city || '',
            venue_country: mm.venue_country || '',
            home_team_name: mm.home_team_name || '',
            home_team_id: mm.home_team_id ?? null,
            away_team_name: mm.away_team_name || '',
            away_team_id: mm.away_team_id ?? null,
            homeScore_current: mm.homeScore_current ?? null,
            homeScore_period1: mm.homeScore_period1 ?? null,
            homeScore_period2: mm.homeScore_period2 ?? null,
            homeScore_period3: mm.homeScore_period3 ?? null,
            homeScore_period4: mm.homeScore_period4 ?? null,
            homeScore_penalties: mm.homeScore_penalties ?? null,
            homeScore_normaltime: mm.homeScore_normaltime ?? null,
            awayScore_current: mm.awayScore_current ?? null,
            awayScore_period1: mm.awayScore_period1 ?? null,
            awayScore_period2: mm.awayScore_period2 ?? null,
            awayScore_period3: mm.awayScore_period3 ?? null,
            awayScore_period4: mm.awayScore_period4 ?? null,
            awayScore_penalties: mm.awayScore_penalties ?? null,
            awayScore_normaltime: mm.awayScore_normaltime ?? null,
            currentPeriodStartTimestamp: mm.currentPeriodStartTimestamp ?? null,
            match_id, // ✅ real API match_id
            api_event_id: mm.api_event_id ?? null,
            startTimestamp,
            slug: mm.slug || '',
            finalResultOnly: mm.finalResultOnly === true,
            start_live_at,
            last_scraped_at: Math.floor(Date.now() / 1000),
          };

          // ✅ Insert new match (since we skipped duplicates above)
          await Match.create(doc);

          // 🚨 ADDED: Check if match is starting soon AND is NOT postponed
          if (startTimestamp) {
            const now = Math.floor(Date.now() / 1000);
            const isStartingSoon = startTimestamp - now <= LOOKAHEAD_WINDOW_SECONDS;
            const isNotPostponed = doc.status_type !== 'postponed';
            
            if (isStartingSoon && isNotPostponed) {
              await MatchWatchList.findOneAndUpdate(
                { match_id },
                {
                  match_id,
                  startTimestamp,
                  status_type: doc.status_type,
                  active: true,
                },
                { upsert: true, new: true }
              );
              
              if (DEBUG) console.log(`✅ Added to watchlist: ${match_id} - ${doc.home_team_name} vs ${doc.away_team_name}`);
            } else if (DEBUG && isStartingSoon && !isNotPostponed) {
              console.log(`⏭️ Skipping postponed match from watchlist: ${match_id}`);
            }
          }

          if (DEBUG) console.log('✅ Inserted match', match_id, doc.slug);
        } catch (innerErr) {
          console.error('❌ Error processing match:', innerErr.message);
        }
      }

      console.log(
        `✅ Scraper finished: processed ${data.matches.length} matches.`
      );
    } catch (err) {
      console.error('❌ Scraper error:', err.message);
    }
  }

  console.log('✅ All scrapers done.');
}

// Schedule every 15 minutes
cron.schedule('*/15 * * * *', runScrapersOnce);
console.log('⏳ Matches job scheduled to run every 15 minutes.');

// Run once at startup
runScrapersOnce().catch((e) => console.error('Startup run error:', e.message));