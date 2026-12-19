const { Match } = require('../../models/football/match.model');
const { MatchWatchList } = require('../../models/football/matchWatchList.model');

class MatchService {
  constructor() {
    this.DEBUG = false;
    this.LOOKAHEAD_WINDOW_SECONDS = 60 * 60;
    this.START_LIVE_DELAY_SECONDS = 5 * 60;
  }

  async findMatchByMatchId(match_id) {
    return await Match.findOne({ match_id }).lean();
  }

  async createOrUpdateMatch(matchData) {
    const { match_id, ...fields } = matchData;
    if (!match_id || typeof match_id !== 'string') {
      throw new TypeError('A string match_id is required for match upserts');
    }

    let result;
    try {
      result = await Match.updateOne(
        { match_id },
        { $set: { ...fields, updatedAt: new Date() }, $setOnInsert: { match_id } },
        { upsert: true, runValidators: true, setDefaultsOnInsert: true }
      );
    } catch (error) {
      if (error.code !== 11000) throw error;
      result = await Match.updateOne(
        { match_id },
        { $set: { ...fields, updatedAt: new Date() } },
        { runValidators: true }
      );
    }

    const match = await Match.findOne({ match_id }).lean();
    if (!match) throw new Error(`Match upsert did not return a document: ${match_id}`);
    return { match, created: Boolean(result.upsertedCount || result.upsertedId) };
  }

  async addToWatchList(match_id, startTimestamp, status_type) {
    try {
      const now = Math.floor(Date.now() / 1000);
      const start_live_at = startTimestamp
        ? startTimestamp -
          (this.LOOKAHEAD_WINDOW_SECONDS - this.START_LIVE_DELAY_SECONDS)
        : null;

      if (status_type === 'postponed') {
        await MatchWatchList.updateOne({ match_id }, { $set: { active: false } });
        return false;
      }

      const normalizedStartTimestamp = startTimestamp == null ? null : Number(startTimestamp);
      if (normalizedStartTimestamp !== null && Number.isFinite(normalizedStartTimestamp) && normalizedStartTimestamp - now <= this.LOOKAHEAD_WINDOW_SECONDS && normalizedStartTimestamp - now >= -300) {
        await MatchWatchList.updateOne(
          { match_id },
          {
            $set: { startTimestamp: normalizedStartTimestamp, start_live_at, status_type, active: true },
            $setOnInsert: { match_id },
          },
          { upsert: true, runValidators: true, setDefaultsOnInsert: true }
        );
        
        if (this.DEBUG) console.log(`Added to watchlist: ${match_id}`);
        return true;
      }
      return false;
    } catch (error) {
      console.error(`Error adding to watchlist: ${error.message}`);
      return false;
    }
  }

  async processScrapedMatch(matchData) {
    try {
      const startTimestamp = matchData.startTimestamp
        ? Number(matchData.startTimestamp)
        : null;
      if (startTimestamp !== null && !Number.isFinite(startTimestamp)) {
        throw new TypeError('startTimestamp must be a finite Unix timestamp');
      }

      const match_id =
        matchData.match_id ??
        matchData.event_id ??
        matchData.api_event_id ??
        null;

      if (!match_id) {
        console.warn('Skipping match with no match_id:', matchData);
        return null;
      }

      const matchDoc = {
        competition_name: matchData.competition_name || '',
        competition_id: matchData.competition_id ?? null,
        round: matchData.round ?? '',
        status_code: matchData.status_code ?? 0,
        status_description: matchData.status_description || 'not_started',
        status_type: matchData.status_type || matchData.status || 'not_started',
        winner_code: matchData.winner_code ?? matchData.winnerCode ?? null,
        venue_name: matchData.venue_name || '',
        venue_city: matchData.venue_city || '',
        venue_country: matchData.venue_country || '',
        home_team_name: matchData.home_team_name || '',
        home_team_id: matchData.home_team_id ?? null,
        away_team_name: matchData.away_team_name || '',
        away_team_id: matchData.away_team_id ?? null,
        homeScore_current: matchData.homeScore_current ?? null,
        homeScore_period1: matchData.homeScore_period1 ?? null,
        homeScore_period2: matchData.homeScore_period2 ?? null,
        homeScore_period3: matchData.homeScore_period3 ?? null,
        homeScore_period4: matchData.homeScore_period4 ?? null,
        homeScore_penalties: matchData.homeScore_penalties ?? null,
        homeScore_normaltime: matchData.homeScore_normaltime ?? null,
        awayScore_current: matchData.awayScore_current ?? null,
        awayScore_period1: matchData.awayScore_period1 ?? null,
        awayScore_period2: matchData.awayScore_period2 ?? null,
        awayScore_period3: matchData.awayScore_period3 ?? null,
        awayScore_period4: matchData.awayScore_period4 ?? null,
        awayScore_penalties: matchData.awayScore_penalties ?? null,
        awayScore_normaltime: matchData.awayScore_normaltime ?? null,
        currentPeriodStartTimestamp: matchData.currentPeriodStartTimestamp ?? null,
        match_id: String(match_id),
        api_event_id: matchData.api_event_id == null ? null : String(matchData.api_event_id),
        startTimestamp,
        slug: matchData.slug || '',
        finalResultOnly: matchData.finalResultOnly === true,
        last_scraped_at: Math.floor(Date.now() / 1000),
      };

      const result = await this.createOrUpdateMatch(matchDoc);

      await this.addToWatchList(
        match_id,
        startTimestamp,
        matchDoc.status_type
      );

      return result;
    } catch (error) {
      console.error(`Error processing match: ${error.message}`);
      throw error;
    }
  }

  async bulkProcessMatches(matchesArray, options = {}) {
    if (!Array.isArray(matchesArray)) {
      throw new TypeError('matchesArray must be an array');
    }

    const concurrency = Math.max(1, Math.min(Number(options.concurrency) || 5, 20));
    const results = { total: matchesArray.length, created: 0, updated: 0, failed: 0 };
    let cursor = 0;

    const worker = async () => {
      while (true) {
        const index = cursor++;
        if (index >= matchesArray.length) return;

        try {
          const result = await this.processScrapedMatch(matchesArray[index]);
          if (result?.created) results.created++;
          else if (result) results.updated++;
          else results.failed++;
        } catch (error) {
          results.failed++;
          console.error(JSON.stringify({
            level: 'error',
            event: 'match_ingestion_failed',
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