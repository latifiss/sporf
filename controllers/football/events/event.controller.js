const { Event, Match } = require('../../../models/football/events/event.model');

exports.getMatchById = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Event.findOne({ id });

    if (!match) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Match not found',
      });
    }

    res.status(200).json({
      code: 1,
      data: match,
      message: 'Match retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching match:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving match',
    });
  }
};

exports.getMatchesByIds = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'ids must be an array',
      });
    }

    const matches = await Event.find({
      id: { $in: ids },
    });

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Matches retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by ids:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches',
    });
  }
};

exports.upsertMatch = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'id is required',
      });
    }

    const existingMatch = await Event.findOne({ id });

    let result;
    if (existingMatch) {
      result = await Event.findOneAndUpdate({ id }, req.body, {
        new: true,
        runValidators: true,
        upsert: false,
      });
    } else {
      result = new Match(req.body);
      await result.save();
    }

    res.status(200).json({
      code: 1,
      data: result,
      message: existingMatch
        ? 'Match updated successfully'
        : 'Match created successfully',
    });
  } catch (error) {
    console.error('Error upserting match:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Validation error: ' + error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Duplicate match ID',
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error saving match',
    });
  }
};

exports.createMatch = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'id is required',
      });
    }

    const existing = await Event.findOne({ id });
    if (existing) {
      return res.status(409).json({
        code: 0,
        data: null,
        message: 'Match with this ID already exists',
      });
    }

    const match = new Match(req.body);
    await match.save();

    res.status(201).json({
      code: 1,
      data: match,
      message: 'Match created successfully',
    });
  } catch (error) {
    console.error('Error creating match:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Validation error: ' + error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Duplicate match ID',
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error creating match',
    });
  }
};

exports.updateMatch = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Event.findOneAndUpdate({ id }, req.body, {
      new: true,
      runValidators: true,
      upsert: false,
    });

    if (!match) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Match not found',
      });
    }

    res.status(200).json({
      code: 1,
      data: match,
      message: 'Match updated successfully',
    });
  } catch (error) {
    console.error('Error updating match:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Validation error: ' + error.message,
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error updating match',
    });
  }
};

exports.deleteMatch = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Event.findOneAndDelete({ id });

    if (!match) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Match not found',
      });
    }

    res.status(200).json({
      code: 1,
      data: null,
      message: 'Match deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting match:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error deleting match',
    });
  }
};

exports.getAllMatches = async (req, res) => {
  try {
    const { limit = 100, page = 1 } = req.query;

    const matches = await Event.find()
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments();

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Matches retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching all matches:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches',
    });
  }
};

exports.getMatchesByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const { limit = 100 } = req.query;

    const dateObj = new Date(date);
    const startTimestamp = Math.floor(dateObj.getTime() / 1000);
    const endTimestamp = startTimestamp + 86400;

    const matches = await Event.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lt: endTimestamp,
      },
    })
      .sort({ startTimestamp: 1 })
      .limit(parseInt(limit));

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Matches by date retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by date:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by date',
    });
  }
};

exports.getKeyMatchesByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const { limit = 20 } = req.query;

    const dateObj = new Date(date);
    const startTimestamp = Math.floor(dateObj.getTime() / 1000);
    const endTimestamp = startTimestamp + 86400;

    const matches = await Event.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lt: endTimestamp,
      },
      'tournament.priority': { $gte: 10 },
    })
      .sort({
        'tournament.priority': -1,
        startTimestamp: 1,
      })
      .limit(parseInt(limit));

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Key matches by date retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching key matches by date:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving key matches by date',
    });
  }
};

exports.getMatchesByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const { limit = 100 } = req.query;

    const matches = await Event.find({
      'status.type': status,
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Matches by status retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by status:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by status',
    });
  }
};

exports.getMatchesByStatusByDate = async (req, res) => {
  try {
    const { status, date } = req.params;
    const { limit = 100 } = req.query;

    const dateObj = new Date(date);
    const startTimestamp = Math.floor(dateObj.getTime() / 1000);
    const endTimestamp = startTimestamp + 86400;

    const matches = await Event.find({
      'status.type': status,
      startTimestamp: {
        $gte: startTimestamp,
        $lt: endTimestamp,
      },
    })
      .sort({ startTimestamp: 1 })
      .limit(parseInt(limit));

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Matches by status and date retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by status and date:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by status and date',
    });
  }
};

exports.getMatchesByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const { limit = 100, page = 1 } = req.query;

    const matches = await Event.find({
      'tournament.id': competitionId,
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments({
      'tournament.id': competitionId,
    });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Matches by competition retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by competition:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by competition',
    });
  }
};

exports.getMatchesByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 100, page = 1 } = req.query;

    const matches = await Event.find({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
    });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Matches by team retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by team:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by team',
    });
  }
};

exports.getResults = async (req, res) => {
  try {
    const { limit = 100, page = 1, days = 7 } = req.query;

    const cutoffTimestamp =
      Math.floor(Date.now() / 1000) - parseInt(days) * 86400;

    const matches = await Event.find({
      'status.type': 'finished',
      startTimestamp: { $gte: cutoffTimestamp },
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments({
      'status.type': 'finished',
      startTimestamp: { $gte: cutoffTimestamp },
    });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Recent results retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching results:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving results',
    });
  }
};

exports.getFixtures = async (req, res) => {
  try {
    const { limit = 100, page = 1, days = 7 } = req.query;

    const cutoffTimestamp = Math.floor(Date.now() / 1000);
    const futureTimestamp = cutoffTimestamp + parseInt(days) * 86400;

    const matches = await Event.find({
      'status.type': { $in: ['notstarted', 'canceled', 'postponed'] },
      startTimestamp: {
        $gte: cutoffTimestamp,
        $lt: futureTimestamp,
      },
    })
      .sort({ startTimestamp: 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments({
      'status.type': { $in: ['notstarted', 'canceled', 'postponed'] },
      startTimestamp: {
        $gte: cutoffTimestamp,
        $lt: futureTimestamp,
      },
    });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Upcoming fixtures retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching fixtures:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving fixtures',
    });
  }
};

exports.getLiveMatches = async (req, res) => {
  try {
    const matches = await Event.find({
      'status.type': 'inprogress',
    }).sort({ startTimestamp: 1 });

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Live matches retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching live matches:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving live matches',
    });
  }
};

exports.getHeadToHead = async (req, res) => {
  try {
    const { team1Id, team2Id } = req.params;
    const { limit = 10 } = req.query;

    const matches = await Event.find({
      $or: [
        {
          'homeTeam.id': team1Id,
          'awayTeam.id': team2Id,
        },
        {
          'homeTeam.id': team2Id,
          'awayTeam.id': team1Id,
        },
      ],
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));

    const stats = {
      total: matches.length,
      team1Wins: 0,
      team2Wins: 0,
      draws: 0,
      team1Goals: 0,
      team2Goals: 0,
    };

    matches.forEach((match) => {
      const isTeam1Home = match.homeTeam.id === team1Id;
      const team1Score = isTeam1Home
        ? match.homeScore.current
        : match.awayScore.current;
      const team2Score = isTeam1Home
        ? match.awayScore.current
        : match.homeScore.current;

      stats.team1Goals += team1Score;
      stats.team2Goals += team2Score;

      if (team1Score > team2Score) stats.team1Wins++;
      else if (team2Score > team1Score) stats.team2Wins++;
      else stats.draws++;
    });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        stats,
      },
      message: 'Head to head retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching head to head:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving head to head',
    });
  }
};

exports.getMatchesByRound = async (req, res) => {
  try {
    const { competitionId, round } = req.params;

    const matches = await Event.find({
      'tournament.id': competitionId,
      'roundInfo.round': parseInt(round),
    }).sort({ startTimestamp: 1 });

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Matches by round retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by round:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by round',
    });
  }
};

exports.getMatchesByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const { limit = 100, page = 1 } = req.query;

    const matches = await Event.find({
      'tournament.category.name': { $regex: country, $options: 'i' },
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments({
      'tournament.category.name': { $regex: country, $options: 'i' },
    });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Matches by country retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by country:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by country',
    });
  }
};

exports.getMatchesByVenue = async (req, res) => {
  try {
    const { venueId } = req.params;
    const { limit = 100, page = 1 } = req.query;

    const matches = await Event.find({
      'venue.id': venueId,
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments({ 'venue.id': venueId });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Matches by venue retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by venue:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by venue',
    });
  }
};

exports.getMatchesByReferee = async (req, res) => {
  try {
    const { refereeId } = req.params;
    const { limit = 100, page = 1 } = req.query;

    const matches = await Event.find({
      'referee.id': refereeId,
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments({ 'referee.id': refereeId });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Matches by referee retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by referee:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by referee',
    });
  }
};

exports.searchMatches = async (req, res) => {
  try {
    const { query } = req.query;
    const { limit = 50 } = req.query;

    const matches = await Event.find({
      $or: [
        { 'homeTeam.name': { $regex: query, $options: 'i' } },
        { 'awayTeam.name': { $regex: query, $options: 'i' } },
        { 'tournament.name': { $regex: query, $options: 'i' } },
        { 'venue.stadium.name': { $regex: query, $options: 'i' } },
        { 'referee.name': { $regex: query, $options: 'i' } },
      ],
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Matches search completed',
    });
  } catch (error) {
    console.error('Error searching matches:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error searching matches',
    });
  }
};

exports.getTodayMatches = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const startTimestamp = Math.floor(today.getTime() / 1000);
    const endTimestamp = Math.floor(tomorrow.getTime() / 1000);

    const matches = await Event.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lt: endTimestamp,
      },
    }).sort({ startTimestamp: 1 });

    const liveMatches = matches.filter((m) => m.status.type === 'inprogress');
    const upcomingMatches = matches.filter(
      (m) => m.status.type === 'notstarted'
    );
    const finishedMatches = matches.filter((m) => m.status.type === 'finished');

    res.status(200).json({
      code: 1,
      data: {
        total: matches.length,
        live: liveMatches,
        upcoming: upcomingMatches,
        finished: finishedMatches,
        all: matches,
      },
      message: 'Today matches retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching today matches:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving today matches',
    });
  }
};

exports.getTomorrowMatches = async (req, res) => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

    const startTimestamp = Math.floor(tomorrow.getTime() / 1000);
    const endTimestamp = Math.floor(dayAfterTomorrow.getTime() / 1000);

    const matches = await Event.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lt: endTimestamp,
      },
    }).sort({ startTimestamp: 1 });

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Tomorrow matches retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching tomorrow matches:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving tomorrow matches',
    });
  }
};

exports.getYesterdayMatches = async (req, res) => {
  try {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    const today = new Date(yesterday);
    today.setDate(today.getDate() + 1);

    const startTimestamp = Math.floor(yesterday.getTime() / 1000);
    const endTimestamp = Math.floor(today.getTime() / 1000);

    const matches = await Event.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lt: endTimestamp,
      },
    }).sort({ startTimestamp: -1 });

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Yesterday matches retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching yesterday matches:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving yesterday matches',
    });
  }
};

exports.getMatchesByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.params;
    const { limit = 200 } = req.query;

    const startTimestamp = Math.floor(new Date(startDate).getTime() / 1000);
    const endTimestamp = Math.floor(new Date(endDate).getTime() / 1000) + 86400;

    const matches = await Event.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lt: endTimestamp,
      },
    })
      .sort({ startTimestamp: 1 })
      .limit(parseInt(limit));

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Matches by date range retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by date range:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by date range',
    });
  }
};

exports.updateMatchScore = async (req, res) => {
  try {
    const { id } = req.params;
    const { homeScore, awayScore } = req.body;

    const match = await Event.findOneAndUpdate(
      { id },
      {
        'homeScore.current': homeScore,
        'awayScore.current': awayScore,
        'homeScore.display': homeScore,
        'awayScore.display': awayScore,
      },
      { new: true }
    );

    if (!match) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Match not found',
      });
    }

    res.status(200).json({
      code: 1,
      data: match,
      message: 'Match score updated successfully',
    });
  } catch (error) {
    console.error('Error updating match score:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error updating match score',
    });
  }
};

exports.updateMatchStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, winnerCode } = req.body;

    const updateData = {};

    if (status) {
      updateData['status.code'] = status.code;
      updateData['status.description'] = status.description;
      updateData['status.type'] = status.type;
    }

    if (winnerCode !== undefined) {
      updateData.winnerCode = winnerCode;
    }

    const match = await Event.findOneAndUpdate({ id }, updateData, {
      new: true,
    });

    if (!match) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Match not found',
      });
    }

    res.status(200).json({
      code: 1,
      data: match,
      message: 'Match status updated successfully',
    });
  } catch (error) {
    console.error('Error updating match status:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error updating match status',
    });
  }
};

exports.bulkUpsertMatches = async (req, res) => {
  try {
    const { records } = req.body;

    if (!records || !Array.isArray(records)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'records must be an array',
      });
    }

    const operations = [];
    const results = [];
    const errors = [];

    for (const record of records) {
      if (!record.id) {
        errors.push({ record, error: 'id is required' });
        continue;
      }

      operations.push({
        updateOne: {
          filter: { id: record.id },
          update: { $set: record },
          upsert: true,
        },
      });
    }

    if (operations.length > 0) {
      const bulkResult = await Event.bulkWrite(operations, { ordered: false });
      results.push(bulkResult);
    }

    res.status(200).json({
      code: 1,
      data: {
        results,
        errors,
        total_processed: operations.length,
        total_errors: errors.length,
      },
      message: 'Bulk matches operation completed',
    });
  } catch (error) {
    console.error('Error in bulk matches upsert:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error performing bulk matches operation',
    });
  }
};

exports.getMatchStatisticsSummary = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Event.findOne({ id });

    if (!match) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Match not found',
      });
    }

    const summary = {
      match_id: match.id,
      homeTeam: {
        id: match.homeTeam.id,
        name: match.homeTeam.name,
        score: match.homeScore.current,
        corners: match.homeScore.corner,
        yellowCards: match.homeScore.yellow_card,
        redCards: match.homeScore.red_card,
      },
      awayTeam: {
        id: match.awayTeam.id,
        name: match.awayTeam.name,
        score: match.awayScore.current,
        corners: match.awayScore.corner,
        yellowCards: match.awayScore.yellow_card,
        redCards: match.awayScore.red_card,
      },
      tournament: {
        id: match.tournament.id,
        name: match.tournament.name,
        priority: match.tournament.priority,
      },
      status: match.status,
      venue: match.venue,
      referee: match.referee,
      environment: match.environment,
      quick_stats: match.quick_stats,
      goalScorers: {
        home: match.scores_detail.home,
        away: match.scores_detail.away,
      },
    };

    res.status(200).json({
      code: 1,
      data: summary,
      message: 'Match statistics summary retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting match statistics summary:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving match statistics summary',
    });
  }
};

exports.getMatchesByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 100, page = 1, status } = req.query;

    let query = {
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
    };

    if (status) {
      query['status.type'] = status;
    }

    const matches = await Event.find(query)
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments(query);

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Matches by team retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by team:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by team',
    });
  }
};

exports.getFixturesByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 100, page = 1 } = req.query;

    const currentTimestamp = Math.floor(Date.now() / 1000);

    const matches = await Event.find({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'status.type': { $in: ['notstarted', 'canceled', 'postponed'] },
      startTimestamp: { $gt: currentTimestamp },
    })
      .sort({ startTimestamp: 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'status.type': { $in: ['notstarted', 'canceled', 'postponed'] },
      startTimestamp: { $gt: currentTimestamp },
    });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Team fixtures retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching team fixtures:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team fixtures',
    });
  }
};

exports.getResultsByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 100, page = 1, days } = req.query;

    const currentTimestamp = Math.floor(Date.now() / 1000);
    let dateFilter = {};

    if (days) {
      const cutoffTimestamp = currentTimestamp - parseInt(days) * 86400;
      dateFilter = { startTimestamp: { $gte: cutoffTimestamp } };
    }

    const matches = await Event.find({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'status.type': 'finished',
      ...dateFilter,
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'status.type': 'finished',
      ...dateFilter,
    });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Team results retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching team results:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team results',
    });
  }
};

exports.getFixturesByTeamByCompetition = async (req, res) => {
  try {
    const { teamId, competitionId } = req.params;
    const { limit = 100, page = 1 } = req.query;

    const currentTimestamp = Math.floor(Date.now() / 1000);

    const matches = await Event.find({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'tournament.id': competitionId,
      'status.type': { $in: ['notstarted', 'canceled', 'postponed'] },
      startTimestamp: { $gt: currentTimestamp },
    })
      .sort({ startTimestamp: 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'tournament.id': competitionId,
      'status.type': { $in: ['notstarted', 'canceled', 'postponed'] },
      startTimestamp: { $gt: currentTimestamp },
    });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Team fixtures by competition retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching team fixtures by competition:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team fixtures by competition',
    });
  }
};

exports.getResultsByTeamByCompetition = async (req, res) => {
  try {
    const { teamId, competitionId } = req.params;
    const { limit = 100, page = 1, days } = req.query;

    const currentTimestamp = Math.floor(Date.now() / 1000);
    let dateFilter = {};

    if (days) {
      const cutoffTimestamp = currentTimestamp - parseInt(days) * 86400;
      dateFilter = { startTimestamp: { $gte: cutoffTimestamp } };
    }

    const matches = await Event.find({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'tournament.id': competitionId,
      'status.type': 'finished',
      ...dateFilter,
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'tournament.id': competitionId,
      'status.type': 'finished',
      ...dateFilter,
    });

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Team results by competition retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching team results by competition:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team results by competition',
    });
  }
};

exports.getTeamStatistics = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { days = 365 } = req.query;

    const cutoffTimestamp =
      Math.floor(Date.now() / 1000) - parseInt(days) * 86400;

    const matches = await Event.find({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'status.type': 'finished',
      startTimestamp: { $gte: cutoffTimestamp },
    }).sort({ startTimestamp: -1 });

    const stats = {
      total_matches: matches.length,
      wins: 0,
      draws: 0,
      losses: 0,
      goals_scored: 0,
      goals_conceded: 0,
      home_matches: 0,
      away_matches: 0,
      home_wins: 0,
      away_wins: 0,
      clean_sheets: 0,
      failed_to_score: 0,
      avg_goals_scored: 0,
      avg_goals_conceded: 0,
    };

    matches.forEach((match) => {
      const isHome = match.homeTeam.id === teamId;
      const teamScore = isHome
        ? match.homeScore.current
        : match.awayScore.current;
      const opponentScore = isHome
        ? match.awayScore.current
        : match.homeScore.current;

      stats.goals_scored += teamScore;
      stats.goals_conceded += opponentScore;

      if (isHome) {
        stats.home_matches++;
        if (teamScore > opponentScore) stats.home_wins++;
      } else {
        stats.away_matches++;
        if (teamScore > opponentScore) stats.away_wins++;
      }

      if (teamScore > opponentScore) stats.wins++;
      else if (teamScore < opponentScore) stats.losses++;
      else stats.draws++;

      if (opponentScore === 0) stats.clean_sheets++;
      if (teamScore === 0) stats.failed_to_score++;
    });

    if (matches.length > 0) {
      stats.avg_goals_scored = parseFloat(
        (stats.goals_scored / matches.length).toFixed(2)
      );
      stats.avg_goals_conceded = parseFloat(
        (stats.goals_conceded / matches.length).toFixed(2)
      );
      stats.win_percentage = parseFloat(
        ((stats.wins / matches.length) * 100).toFixed(1)
      );
      stats.draw_percentage = parseFloat(
        ((stats.draws / matches.length) * 100).toFixed(1)
      );
      stats.loss_percentage = parseFloat(
        ((stats.losses / matches.length) * 100).toFixed(1)
      );
    }

    res.status(200).json({
      code: 1,
      data: {
        statistics: stats,
        recent_matches: matches.slice(0, 10),
      },
      message: 'Team statistics retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching team statistics:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team statistics',
    });
  }
};

exports.getTeamForm = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 10 } = req.query;

    const matches = await Event.find({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'status.type': 'finished',
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));

    const form = matches.map((match) => {
      const isHome = match.homeTeam.id === teamId;
      const teamScore = isHome
        ? match.homeScore.current
        : match.awayScore.current;
      const opponentScore = isHome
        ? match.awayScore.current
        : match.homeScore.current;

      let result = 'D';
      if (teamScore > opponentScore) result = 'W';
      else if (teamScore < opponentScore) result = 'L';

      return {
        match_id: match.id,
        date: new Date(match.startTimestamp * 1000).toISOString().split('T')[0],
        opponent: isHome ? match.awayTeam.name : match.homeTeam.name,
        is_home: isHome,
        score: `${teamScore}-${opponentScore}`,
        result: result,
      };
    });

    const formString = form.map((m) => m.result).join('');

    res.status(200).json({
      code: 1,
      data: {
        form: form,
        form_string: formString,
        recent_results: formString.split('').slice(0, 5).join(''),
        wins: formString.split('W').length - 1,
        draws: formString.split('D').length - 1,
        losses: formString.split('L').length - 1,
      },
      message: 'Team form retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching team form:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team form',
    });
  }
};

exports.getHomeMatchesByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 100, page = 1, status } = req.query;

    let query = {
      'homeTeam.id': teamId,
    };

    if (status) {
      query['status.type'] = status;
    }

    const matches = await Event.find(query)
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments(query);

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Home matches by team retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching home matches by team:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving home matches by team',
    });
  }
};

exports.getAwayMatchesByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 100, page = 1, status } = req.query;

    let query = {
      'awayTeam.id': teamId,
    };

    if (status) {
      query['status.type'] = status;
    }

    const matches = await Event.find(query)
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments(query);

    res.status(200).json({
      code: 1,
      data: {
        matches,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Away matches by team retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching away matches by team:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving away matches by team',
    });
  }
};

exports.getTeamUpcomingFixtures = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 5 } = req.query;

    const currentTimestamp = Math.floor(Date.now() / 1000);

    const matches = await Event.find({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'status.type': { $in: ['notstarted', 'canceled', 'postponed'] },
      startTimestamp: { $gt: currentTimestamp },
    })
      .sort({ startTimestamp: 1 })
      .limit(parseInt(limit));

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Team upcoming fixtures retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching team upcoming fixtures:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team upcoming fixtures',
    });
  }
};

exports.getTeamRecentResults = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 5 } = req.query;

    const matches = await Event.find({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'status.type': 'finished',
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      code: 1,
      data: matches,
      message: 'Team recent results retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching team recent results:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team recent results',
    });
  }
};

exports.getTeamCompetitionStats = async (req, res) => {
  try {
    const { teamId, competitionId } = req.params;

    const matches = await Event.find({
      $or: [{ 'homeTeam.id': teamId }, { 'awayTeam.id': teamId }],
      'tournament.id': competitionId,
      'status.type': 'finished',
    }).sort({ startTimestamp: -1 });

    const stats = {
      total_matches: matches.length,
      wins: 0,
      draws: 0,
      losses: 0,
      goals_scored: 0,
      goals_conceded: 0,
      home_matches: 0,
      away_matches: 0,
      points: 0,
    };

    matches.forEach((match) => {
      const isHome = match.homeTeam.id === teamId;
      const teamScore = isHome
        ? match.homeScore.current
        : match.awayScore.current;
      const opponentScore = isHome
        ? match.awayScore.current
        : match.homeScore.current;

      stats.goals_scored += teamScore;
      stats.goals_conceded += opponentScore;

      if (isHome) {
        stats.home_matches++;
      } else {
        stats.away_matches++;
      }

      if (teamScore > opponentScore) {
        stats.wins++;
        stats.points += 3;
      } else if (teamScore < opponentScore) {
        stats.losses++;
      } else {
        stats.draws++;
        stats.points += 1;
      }
    });

    if (matches.length > 0) {
      stats.avg_goals_scored = parseFloat(
        (stats.goals_scored / matches.length).toFixed(2)
      );
      stats.avg_goals_conceded = parseFloat(
        (stats.goals_conceded / matches.length).toFixed(2)
      );
      stats.avg_points_per_game = parseFloat(
        (stats.points / matches.length).toFixed(2)
      );
      stats.win_percentage = parseFloat(
        ((stats.wins / matches.length) * 100).toFixed(1)
      );
    }

    res.status(200).json({
      code: 1,
      data: {
        competition_id: competitionId,
        statistics: stats,
        matches_count: matches.length,
      },
      message: 'Team competition statistics retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching team competition stats:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team competition statistics',
    });
  }
};
