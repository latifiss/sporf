const { Match } = require('../../../models/football/events/event.model');
const { ingestEvent, syncEventWatchlist } = require('../../../ingestion/football/events/eventIngestion.service');

class EventService {
  async findEventByEventId(eventId) {
    return Match.findOne({ match_id: eventId }).lean();
  }

  async createOrUpdateEvent(matchData) {
    const result = await ingestEvent(matchData);
    if (result.skipped) return { match: null, created: false };
    const event = await Match.findOne({ match_id: result.match_id }).lean();
    if (!event) throw new Error(`Event upsert did not return a document: ${result.match_id}`);
    return { event, created: result.created };
  }

  async addToWatchList(match_id, startTimestamp, status_type) {
    const normalized = startTimestamp == null ? null : Number(startTimestamp);
    if (normalized !== null && (!Number.isFinite(normalized) || normalized < 0)) {
      throw new TypeError('startTimestamp must be a finite non-negative Unix timestamp');
    }
    return syncEventWatchlist({
      match_id: String(match_id),
      startTimestamp: normalized,
      status_type,
    });
  }

  async processScrapedEvent(matchData) {
    const result = await ingestEvent(matchData);
    if (result.skipped) return null;
    const event = await Match.findOne({ match_id: result.match_id }).lean();
    if (!event) throw new Error(`Event upsert did not return a document: ${result.match_id}`);
    return { event, created: result.created };
  }

  async bulkProcessEvents(eventsArray, options = {}) {
    if (!Array.isArray(eventsArray)) throw new TypeError('eventsArray must be an array');
    const concurrency = Math.max(1, Math.min(Number(options.concurrency) || 5, 20));
    const results = { total: eventsArray.length, created: 0, updated: 0, failed: 0 };
    let cursor = 0;

    const worker = async () => {
      while (true) {
        const index = cursor++;
        if (index >= eventsArray.length) return;
        try {
          const result = await this.processScrapedEvent(eventsArray[index]);
          if (result?.created) results.created += 1;
          else if (result) results.updated += 1;
          else results.failed += 1;
        } catch (error) {
          results.failed += 1;
          console.error(JSON.stringify({
            level: 'error',
            event: 'football_event_ingestion_failed',
            eventId: eventsArray[index]?.match_id ?? eventsArray[index]?.event_id ?? null,
            message: error.message,
          }));
        }
      }
    };

    await Promise.all(Array.from(
      { length: Math.min(concurrency, eventsArray.length) },
      () => worker()
    ));
    return results;
  }
}

module.exports = new EventService();
