const { Match } = require('../../models/football/match.model');
const { ingestMatch, syncMatchWatchlist } = require('../../sports/football/ingestion/matchIngestion.service');

class MatchService {
  async findMatchByMatchId(match_id) {
    return Match.findOne({ match_id }).lean();
  }

  async createOrUpdateMatch(matchData) {
    const result = await ingestMatch(matchData);
    if (result.skipped) return { match: null, created: false };
    const match = await Match.findOne({ match_id: result.match_id }).lean();
    if (!match) throw new Error(`Match upsert did not return a document: ${result.match_id}`);
    return { match, created: result.created };
  }

  async addToWatchList(match_id, startTimestamp, status_type) {
    const normalized = startTimestamp == null ? null : Number(startTimestamp);
    if (normalized !== null && (!Number.isFinite(normalized) || normalized < 0)) {
      throw new TypeError('startTimestamp must be a finite non-negative Unix timestamp');
    }
    return syncMatchWatchlist({
      match_id: String(match_id),
      startTimestamp: normalized,
      status_type,
    });
  }

  async processScrapedMatch(matchData) {
    const result = await ingestMatch(matchData);
    if (result.skipped) return null;
    const match = await Match.findOne({ match_id: result.match_id }).lean();
    if (!match) throw new Error(`Match upsert did not return a document: ${result.match_id}`);
    return { match, created: result.created };
  }

  async bulkProcessMatches(matchesArray, options = {}) {
    if (!Array.isArray(matchesArray)) throw new TypeError('matchesArray must be an array');
    const concurrency = Math.max(1, Math.min(Number(options.concurrency) || 5, 20));
    const results = { total: matchesArray.length, created: 0, updated: 0, failed: 0 };
    let cursor = 0;

    const worker = async () => {
      while (true) {
        const index = cursor++;
        if (index >= matchesArray.length) return;
        try {
          const result = await this.processScrapedMatch(matchesArray[index]);
          if (result?.created) results.created += 1;
          else if (result) results.updated += 1;
          else results.failed += 1;
        } catch (error) {
          results.failed += 1;
          console.error(JSON.stringify({
            level: 'error',
            event: 'football_match_ingestion_failed',
            matchId: matchesArray[index]?.match_id ?? matchesArray[index]?.event_id ?? null,
            message: error.message,
          }));
        }
      }
    };

    await Promise.all(Array.from(
      { length: Math.min(concurrency, matchesArray.length) },
      () => worker()
    ));
    return results;
  }
}

module.exports = new MatchService();
