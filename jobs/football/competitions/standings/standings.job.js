const cron = require('node-cron');
const standingsIndex = require('../../../../scripts/football/competitions/standings/index');
const {
  FootballStanding,
} = require('../../../../models/football/competitions/standings/standing.model');

async function updateStandings() {
  console.log('🔄 Running standings update job...');

  for (const scraper of standingsIndex) {
    try {
      const data = await scraper();

      if (!data) {
        console.warn('⚠️ Scraper returned no data, skipping...');
        continue;
      }

      // Upsert logic: find by competition_id + season + type
      await FootballStanding.findOneAndUpdate(
        {
          competition_id: data.competition_id,
          season: data.season,
          type: data.type,
        },
        data,
        { upsert: true, new: true }
      );

      console.log(`✅ Updated standings for ${data.competition_name}`);
    } catch (err) {
      console.error(`❌ Error updating standings: ${err.message}`);
    }
  }

  console.log('✅ All standings updated');
}

// Schedule every 5 minutes
cron.schedule('*/500 * * * *', updateStandings);

console.log('⏳ Standings cron job scheduled to run every 5 minutes');
