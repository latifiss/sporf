const cron = require('node-cron');
const matchesIndex = require('../../../scripts/football/matches/index');
const { FootballMatch: Match } = require('../../../models/football/events/event.model');

async function updateEvents() {
  console.log('🔄 Running matches update job...');

  for (const scraper of matchesIndex) {
    try {
      const data = await scraper();

      if (!data || !Array.isArray(data) || data.length === 0) {
        console.warn('⚠️ Match scraper returned no data, skipping...');
        continue;
      }

      for (const match of data) {
        if (!match.match_id) {
          console.warn('⚠️ Skipping match with no match_id');
          continue;
        }

        await Match.findOneAndUpdate({ match_id: match.match_id }, match, {
          upsert: true,
          new: true,
        });
      }

      console.log(`✅ Updated ${data.length} matches from ${scraper.name}`);
    } catch (err) {
      console.error(
        `❌ Error updating matches from ${scraper.name}: ${err.message}`
      );
    }
  }

  console.log('✅ All matches updated');
}

cron.schedule('*/10 * * * *', updateEvents);

console.log('⏳ Match cron job scheduled to run every 10 minutes');

module.exports = updateEvents;
