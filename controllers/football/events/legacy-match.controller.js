const { Match } = require('../../../models/football/events/event.model');

const convertDateToTimestampRange = (dateString) => {
  const startDate = new Date(`${dateString}T00:00:00.000Z`);
  const endDate = new Date(`${dateString}T23:59:59.999Z`);
  const startTimestamp = Math.floor(startDate.getTime() / 1000).toString();
  const endTimestamp = Math.floor(endDate.getTime() / 1000).toString();
  return { startTimestamp, endTimestamp };
};

const createMatch = async (req, res) => {
  try {
    const match = new Match(req.body);
    await match.save();
    res.status(201).json(match);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateMatch = async (req, res) => {
  try {
    const { id } = req.params;
    const match = await Match.findByIdAndUpdate(id, req.body, { new: true });
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    res.json(match);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getSingleMatch = async (req, res) => {
  try {
    const { id } = req.params;
    const match = await Match.findById(id);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    res.json(match);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllMatches = async (req, res) => {
  try {
    const matches = await Match.find({});
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const matches = await Match.find({ competition_id: competitionId });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const matches = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
    });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const matches = await Match.find({ status_type: status });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getLiveMatches = async (req, res) => {
  try {
    const matches = await Match.find({ status_type: 'inprogress' });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const { startTimestamp, endTimestamp } = convertDateToTimestampRange(date);
    const matches = await Match.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByCompetitionByDate = async (req, res) => {
  try {
    const { competitionId, date } = req.params;
    const { startTimestamp, endTimestamp } = convertDateToTimestampRange(date);
    const matches = await Match.find({
      competition_id: competitionId,
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getFixturesByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 10 } = req.query;
    const fixtures = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      status_type: 'not_started',
    })
      .sort({ startTimestamp: 1 })
      .limit(parseInt(limit));
    res.json(fixtures);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getFixturesByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const { limit = 10 } = req.query;
    const fixtures = await Match.find({
      competition_id: competitionId,
      status_type: 'not_started',
    })
      .sort({ startTimestamp: 1 })
      .limit(parseInt(limit));
    res.json(fixtures);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getFixturesByCompetitionByDate = async (req, res) => {
  try {
    const { competitionId, date } = req.params;
    const { limit = 10 } = req.query;
    const { startTimestamp, endTimestamp } = convertDateToTimestampRange(date);
    const fixtures = await Match.find({
      competition_id: competitionId,
      status_type: 'not_started',
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    })
      .sort({ startTimestamp: 1 })
      .limit(parseInt(limit));
    res.json(fixtures);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getFixturesByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const { limit = 10 } = req.query;
    const { startTimestamp, endTimestamp } = convertDateToTimestampRange(date);
    const fixtures = await Match.find({
      status_type: 'not_started',
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    })
      .sort({ startTimestamp: 1 })
      .limit(parseInt(limit));
    res.json(fixtures);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getResultsByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 10 } = req.query;
    const results = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      status_type: 'finished',
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));
    res.json(results);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getResultsByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const { limit = 10 } = req.query;
    const results = await Match.find({
      competition_id: competitionId,
      status_type: 'finished',
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));
    res.json(results);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getResultsByCompetitionByDate = async (req, res) => {
  try {
    const { competitionId, date } = req.params;
    const { limit = 10 } = req.query;
    const { startTimestamp, endTimestamp } = convertDateToTimestampRange(date);
    const results = await Match.find({
      competition_id: competitionId,
      status_type: 'finished',
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));
    res.json(results);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getResultsByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const { limit = 10 } = req.query;
    const { startTimestamp, endTimestamp } = convertDateToTimestampRange(date);
    const results = await Match.find({
      status_type: 'finished',
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));
    res.json(results);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByMultipleCompetitionByDate = async (req, res) => {
  try {
    const { competitionIds, date } = req.params;
    const competitionIdArray = competitionIds
      .split(',')
      .map((id) => parseInt(id.trim()));
    const { startTimestamp, endTimestamp } = convertDateToTimestampRange(date);
    const matches = await Match.find({
      competition_id: { $in: competitionIdArray },
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getHeadToHeadMatches = async (req, res) => {
  try {
    const { team1Id, team2Id } = req.params;
    const { limit = 10 } = req.query;
    const matches = await Match.find({
      $or: [
        { home_team_id: parseInt(team1Id), away_team_id: parseInt(team2Id) },
        { home_team_id: parseInt(team2Id), away_team_id: parseInt(team1Id) },
      ],
      status_type: 'finished',
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getFixtureByDateRangeForTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { startDate, endDate } = req.query;
    const query = {
      $or: [
        { home_team_id: parseInt(teamId) },
        { away_team_id: parseInt(teamId) },
      ],
      status_type: 'not_started',
    };
    if (startDate && endDate) {
      const start = new Date(`${startDate}T00:00:00.000Z`);
      const end = new Date(`${endDate}T23:59:59.999Z`);
      const startTimestamp = Math.floor(start.getTime() / 1000).toString();
      const endTimestamp = Math.floor(end.getTime() / 1000).toString();
      query.startTimestamp = {
        $gte: startTimestamp,
        $lte: endTimestamp,
      };
    }
    const fixtures = await Match.find(query).sort({ startTimestamp: 1 });
    res.json(fixtures);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const searchMatches = async (req, res) => {
  try {
    const { query } = req.params;
    const matches = await Match.find({
      $or: [
        { slug: { $regex: query, $options: 'i' } },
        { home_team_name: { $regex: query, $options: 'i' } },
        { away_team_name: { $regex: query, $options: 'i' } },
        { competition_name: { $regex: query, $options: 'i' } },
      ],
    }).limit(20);
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamMatchesFixtures = async (req, res) => {
  try {
    const { teamId } = req.params;
    const matches = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      status_type: 'not_started',
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamMatchesResults = async (req, res) => {
  try {
    const { teamId } = req.params;
    const matches = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      status_type: 'finished',
    }).sort({ startTimestamp: -1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getLastNumberMatches = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit } = req.query;
    if (!limit) {
      return res.status(400).json({ error: 'Limit parameter is required' });
    }
    const matches = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      status_type: 'finished',
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getFixtures = async (req, res) => {
  try {
    const fixtures = await Match.find({
      status_type: 'not_started',
    }).sort({ startTimestamp: 1 });
    res.json(fixtures);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getResults = async (req, res) => {
  try {
    const results = await Match.find({
      status_type: 'finished',
    }).sort({ startTimestamp: -1 });
    res.json(results);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTodayMatches = async (req, res) => {
  try {
    const today = new Date();
    const dateString = today.toISOString().split('T')[0];
    const { startTimestamp, endTimestamp } =
      convertDateToTimestampRange(dateString);
    const matches = await Match.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTomorrowMatches = async (req, res) => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split('T')[0];
    const { startTimestamp, endTimestamp } =
      convertDateToTimestampRange(dateString);
    const matches = await Match.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getYesterdayMatches = async (req, res) => {
  try {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dateString = yesterday.toISOString().split('T')[0];
    const { startTimestamp, endTimestamp } =
      convertDateToTimestampRange(dateString);
    const matches = await Match.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const upsertMatch = async (req, res) => {
  try {
    const match = await Match.findOneAndUpdate(
      { match_id: req.body.match_id },
      req.body,
      { new: true, upsert: true },
    );
    res.json(match);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteMatch = async (req, res) => {
  try {
    const { id } = req.params;
    const match = await Match.findByIdAndDelete(id);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    res.json({ message: 'Match deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByIds = async (req, res) => {
  try {
    const { ids } = req.body;
    const matches = await Match.find({ _id: { $in: ids } });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const bulkUpsertMatches = async (req, res) => {
  try {
    const { matches } = req.body;
    const operations = matches.map((match) => ({
      updateOne: {
        filter: { match_id: match.match_id },
        update: match,
        upsert: true,
      },
    }));
    const result = await Match.bulkWrite(operations);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getKeyMatchesByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const { startTimestamp, endTimestamp } = convertDateToTimestampRange(date);
    const matches = await Match.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
      competition_id: { $in: [1, 2, 3, 4, 5] },
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByStatusByDate = async (req, res) => {
  try {
    const { status, date } = req.params;
    const { startTimestamp, endTimestamp } = convertDateToTimestampRange(date);
    const matches = await Match.find({
      status_type: status,
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByRound = async (req, res) => {
  try {
    const { competitionId, round } = req.params;
    const matches = await Match.find({
      competition_id: competitionId,
      round: round,
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const matches = await Match.find({
      venue_country: country,
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByVenue = async (req, res) => {
  try {
    const { venueId } = req.params;
    const matches = await Match.find({
      venue_id: venueId,
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByReferee = async (req, res) => {
  try {
    const { refereeId } = req.params;
    const matches = await Match.find({
      referee_id: refereeId,
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchesByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.params;
    const start = new Date(`${startDate}T00:00:00.000Z`);
    const end = new Date(`${endDate}T23:59:59.999Z`);
    const startTimestamp = Math.floor(start.getTime() / 1000).toString();
    const endTimestamp = Math.floor(end.getTime() / 1000).toString();
    const matches = await Match.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateMatchScore = async (req, res) => {
  try {
    const { id } = req.params;
    const { homeScore, awayScore } = req.body;
    const match = await Match.findByIdAndUpdate(
      id,
      { homeScore_current: homeScore, awayScore_current: awayScore },
      { new: true },
    );
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    res.json(match);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateMatchStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const match = await Match.findByIdAndUpdate(
      id,
      { status_type: status },
      { new: true },
    );
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    res.json(match);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchStatisticsSummary = async (req, res) => {
  try {
    const { id } = req.params;
    const match = await Match.findById(id);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    const summary = {
      match_id: match.match_id,
      home_team: match.home_team_name,
      away_team: match.away_team_name,
      score: `${match.homeScore_current || 0} - ${match.awayScore_current || 0}`,
      status: match.status_type,
      startTimestamp: match.startTimestamp,
      competition: match.competition_name,
    };
    res.json(summary);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getFixturesByTeamByCompetition = async (req, res) => {
  try {
    const { teamId, competitionId } = req.params;
    const matches = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      competition_id: competitionId,
      status_type: 'not_started',
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getResultsByTeamByCompetition = async (req, res) => {
  try {
    const { teamId, competitionId } = req.params;
    const matches = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      competition_id: competitionId,
      status_type: 'finished',
    }).sort({ startTimestamp: -1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamStatistics = async (req, res) => {
  try {
    const { teamId } = req.params;
    const matches = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      status_type: 'finished',
    });
    let wins = 0;
    let draws = 0;
    let losses = 0;
    matches.forEach((match) => {
      if (match.winner_code === 1 && match.home_team_id === parseInt(teamId)) {
        wins++;
      } else if (
        match.winner_code === 2 &&
        match.away_team_id === parseInt(teamId)
      ) {
        wins++;
      } else if (match.winner_code === 3) {
        draws++;
      } else {
        losses++;
      }
    });
    res.json({
      teamId,
      total_matches: matches.length,
      wins,
      draws,
      losses,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamForm = async (req, res) => {
  try {
    const { teamId } = req.params;
    const matches = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      status_type: 'finished',
    })
      .sort({ startTimestamp: -1 })
      .limit(5);
    const form = matches.map((match) => {
      if (match.winner_code === 1 && match.home_team_id === parseInt(teamId)) {
        return 'W';
      } else if (
        match.winner_code === 2 &&
        match.away_team_id === parseInt(teamId)
      ) {
        return 'W';
      } else if (match.winner_code === 3) {
        return 'D';
      } else {
        return 'L';
      }
    });
    res.json({
      teamId,
      form: form.reverse(),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getHomeMatchesByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const matches = await Match.find({
      home_team_id: teamId,
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAwayMatchesByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const matches = await Match.find({
      away_team_id: teamId,
    }).sort({ startTimestamp: 1 });
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamUpcomingFixtures = async (req, res) => {
  try {
    const { teamId } = req.params;
    const matches = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      status_type: 'not_started',
    })
      .sort({ startTimestamp: 1 })
      .limit(5);
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamRecentResults = async (req, res) => {
  try {
    const { teamId } = req.params;
    const matches = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      status_type: 'finished',
    })
      .sort({ startTimestamp: -1 })
      .limit(5);
    res.json(matches);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamCompetitionStats = async (req, res) => {
  try {
    const { teamId, competitionId } = req.params;
    const matches = await Match.find({
      $or: [{ home_team_id: teamId }, { away_team_id: teamId }],
      competition_id: competitionId,
      status_type: 'finished',
    });
    let wins = 0;
    let draws = 0;
    let losses = 0;
    matches.forEach((match) => {
      if (match.winner_code === 1 && match.home_team_id === parseInt(teamId)) {
        wins++;
      } else if (
        match.winner_code === 2 &&
        match.away_team_id === parseInt(teamId)
      ) {
        wins++;
      } else if (match.winner_code === 3) {
        draws++;
      } else {
        losses++;
      }
    });
    res.json({
      teamId,
      competitionId,
      total_matches: matches.length,
      wins,
      draws,
      losses,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createMatch,
  updateMatch,
  getSingleMatch,
  getAllMatches,
  getMatchesByCompetition,
  getMatchesByTeam,
  getMatchesByStatus,
  getLiveMatches,
  getMatchesByDate,
  getMatchesByCompetitionByDate,
  getFixturesByTeam,
  getFixturesByCompetition,
  getFixturesByCompetitionByDate,
  getFixturesByDate,
  getResultsByTeam,
  getResultsByCompetition,
  getResultsByCompetitionByDate,
  getResultsByDate,
  getMatchesByMultipleCompetitionByDate,
  getHeadToHeadMatches,
  getFixtureByDateRangeForTeam,
  searchMatches,
  getTeamMatchesFixtures,
  getTeamMatchesResults,
  getLastNumberMatches,
  getFixtures,
  getResults,
  getTodayMatches,
  getTomorrowMatches,
  getYesterdayMatches,
  upsertMatch,
  deleteMatch,
  getMatchesByIds,
  bulkUpsertMatches,
  getKeyMatchesByDate,
  getMatchesByStatusByDate,
  getMatchesByRound,
  getMatchesByCountry,
  getMatchesByVenue,
  getMatchesByReferee,
  getMatchesByDateRange,
  updateMatchScore,
  updateMatchStatus,
  getMatchStatisticsSummary,
  getFixturesByTeamByCompetition,
  getResultsByTeamByCompetition,
  getTeamStatistics,
  getTeamForm,
  getHomeMatchesByTeam,
  getAwayMatchesByTeam,
  getTeamUpcomingFixtures,
  getTeamRecentResults,
  getTeamCompetitionStats,
};
