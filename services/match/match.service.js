const Match = require('../../models/football/match/match.model');
const mongoose = require('mongoose');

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
    try {
      const {
        match_id,
        competition_id,
        home_team_id,
        away_team_id,
        startTimestamp,
        ...rest
      } = matchData;

      const existingMatch = await Match.findOne({ match_id });

      if (existingMatch) {
        const updatedMatch = await Match.findOneAndUpdate(
          { match_id },
          { ...rest, updatedAt: new Date() },
          { new: true }
        );
        
        if (this.DEBUG) console.log(`Updated match: ${match_id}`);
        return { match: updatedMatch, created: false };
      } else {
        const newMatch = await Match.create({
          match_id,
          competition_id,
          home_team_id,
          away_team_id,
          startTimestamp,
          ...rest
        });
        
        if (this.DEBUG) console.log(`Created match: ${match_id}`);
        return { match: newMatch, created: true };
      }
    } catch (error) {
      console.error(`Error creating/updating match: ${error.message}`);
      throw error;
    }
  }

  async addToWatchList(match_id, startTimestamp, status_type) {
    try {
      const now = Math.floor(Date.now() / 1000);
      const start_live_at = startTimestamp
        ? startTimestamp -
          (this.LOOKAHEAD_WINDOW_SECONDS - this.START_LIVE_DELAY_SECONDS)
        : null;

      if (startTimestamp && startTimestamp - now <= this.LOOKAHEAD_WINDOW_SECONDS) {
        const MatchWatchList = mongoose.model('MatchWatchList');
        
        await MatchWatchList.findOneAndUpdate(
          { match_id },
          {
            match_id,
            startTimestamp,
            start_live_at,
            status_type,
            active: true
          },
          { upsert: true, new: true }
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
        match_id,
        api_event_id: matchData.api_event_id ?? null,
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
      return null;
    }
  }

  async bulkProcessMatches(matchesArray) {
    const results = {
      total: matchesArray.length,
      created: 0,
      updated: 0,
      failed: 0
    };

    for (const matchData of matchesArray) {
      try {
        const result = await this.processScrapedMatch(matchData);
        if (result) {
          if (result.created) results.created++;
          else results.updated++;
        } else {
          results.failed++;
        }
      } catch (error) {
        results.failed++;
        console.error(`Error in bulk processing: ${error.message}`);
      }
    }

    return results;
  }
}

module.exports = new MatchService();