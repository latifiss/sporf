const cron = require('node-cron');
const eventesIndex = require('../../scripts/football/eventes/index');
const { Event } = require('../../../models/football/events/eventDetails.model');

async function updateEventes() {
  console.log('🔄 Running eventes update job...');

  for (const scraper of eventesIndex) {
    try {
      const data = await scraper();

      if (!data || !Array.isArray(data) || data.length === 0) {
        console.warn('⚠️ Eventes scraper returned no data, skipping...');
        continue;
      }

      for (const event of data) {
        if (!event.event_id) {
          console.warn('⚠️ Skipping event with no event_id');
          continue;
        }

        await Event.findOneAndUpdate({ event_id: event.event_id }, event, {
          upsert: true,
          new: true,
        });
      }

      console.log(`✅ Updated ${data.length} eventes from ${scraper.name}`);
    } catch (err) {
      console.error(
        `❌ Error updating eventes from ${scraper.name}: ${err.message}`
      );
    }
  }

  console.log('✅ All eventes updated');
}

cron.schedule('*/10 * * * *', updateEventes);

console.log('⏳ Eventes cron job scheduled to run every 10 minutes');

module.exports = updateEventes;
