const cron = require('node-cron');
const matchesIndex = require('../../scripts/football/matches/index');
const { Event } = require('../../../models/football/matchs/matchDetails.model');

async function updateEventes() {
  console.log('🔄 Running matches update job...');

  for (const scraper of matchesIndex) {
    try {
      const data = await scraper();

      if (!data || !Array.isArray(data) || data.length === 0) {
        console.warn('⚠️ Eventes scraper returned no data, skipping...');
        continue;
      }

      for (const match of data) {
        if (!match.match_id) {
          console.warn('⚠️ Skipping match with no match_id');
          continue;
        }

        await Event.findOneAndUpdate({ match_id: match.match_id }, match, {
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

cron.schedule('*/10 * * * *', updateEventes);

console.log('⏳ Eventes cron job scheduled to run every 10 minutes');

module.exports = updateEventes;
