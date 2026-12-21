const PlayerOfTheMatch = require('../../../models/football/events/playerOfTheMatch.model');

exports.getPlayerOfTheMatchByMatchId = async (req, res) => {
  try {
    const { match_id } = req.params;

    const potm = await PlayerOfTheMatch.findOne({ match_id });

    if (!potm) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Player of the Match not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: potm,
      message: 'Player of the Match retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching Player of the Match:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving Player of the Match',
    });
  }
};

exports.getPlayersOfTheMatchByMatchIds = async (req, res) => {
  try {
    const { match_ids } = req.body;

    if (!match_ids || !Array.isArray(match_ids)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_ids must be an array',
      });
    }

    const potms = await PlayerOfTheMatch.find({
      match_id: { $in: match_ids },
    });

    res.status(200).json({
      code: 1,
      data: potms,
      message: 'Players of the Match retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching Players of the Match by match ids:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving Players of the Match',
    });
  }
};

exports.upsertPlayerOfTheMatch = async (req, res) => {
  try {
    const { match_id } = req.body;

    if (!match_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_id is required',
      });
    }

    const existingPotm = await PlayerOfTheMatch.findOne({ match_id });

    let result;
    if (existingPotm) {
      result = await PlayerOfTheMatch.findOneAndUpdate({ match_id }, req.body, {
        new: true,
        runValidators: true,
        upsert: false,
      });
    } else {
      result = new PlayerOfTheMatch(req.body);
      await result.save();
    }

    res.status(200).json({
      code: 1,
      data: result,
      message: existingPotm
        ? 'Player of the Match updated successfully'
        : 'Player of the Match created successfully',
    });
  } catch (error) {
    console.error('Error upserting Player of the Match:', error);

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
      message: 'Error saving Player of the Match',
    });
  }
};

exports.createPlayerOfTheMatch = async (req, res) => {
  try {
    const { match_id } = req.body;

    if (!match_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_id is required',
      });
    }

    const existing = await PlayerOfTheMatch.findOne({ match_id });
    if (existing) {
      return res.status(409).json({
        code: 0,
        data: null,
        message: 'Player of the Match already exists for this match',
      });
    }

    const potm = new PlayerOfTheMatch(req.body);
    await potm.save();

    res.status(201).json({
      code: 1,
      data: potm,
      message: 'Player of the Match created successfully',
    });
  } catch (error) {
    console.error('Error creating Player of the Match:', error);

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
      message: 'Error creating Player of the Match',
    });
  }
};

exports.updatePlayerOfTheMatch = async (req, res) => {
  try {
    const { match_id } = req.params;

    const potm = await PlayerOfTheMatch.findOneAndUpdate(
      { match_id },
      req.body,
      {
        new: true,
        runValidators: true,
        upsert: false,
      }
    );

    if (!potm) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Player of the Match not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: potm,
      message: 'Player of the Match updated successfully',
    });
  } catch (error) {
    console.error('Error updating Player of the Match:', error);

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
      message: 'Error updating Player of the Match',
    });
  }
};

exports.deletePlayerOfTheMatch = async (req, res) => {
  try {
    const { match_id } = req.params;

    const potm = await PlayerOfTheMatch.findOneAndDelete({ match_id });

    if (!potm) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Player of the Match not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: null,
      message: 'Player of the Match deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting Player of the Match:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error deleting Player of the Match',
    });
  }
};

exports.getPlayerOfTheMatchByPlayerId = async (req, res) => {
  try {
    const { player_id } = req.params;
    const { limit = 50, page = 1 } = req.query;

    const potms = await PlayerOfTheMatch.find({
      'player.id': player_id,
    })
      .sort({ _id: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await PlayerOfTheMatch.countDocuments({
      'player.id': player_id,
    });

    const stats = {
      total_awards: total,
      total_goals: 0,
      total_assists: 0,
      average_rating: 0,
    };

    if (potms.length > 0) {
      potms.forEach((potm) => {
        stats.total_goals += potm.goals;
        stats.total_assists += potm.assists;
        stats.average_rating += parseFloat(potm.value);
      });

      stats.average_rating = parseFloat(
        (stats.average_rating / potms.length).toFixed(2)
      );
      stats.goals_per_award = parseFloat(
        (stats.total_goals / potms.length).toFixed(2)
      );
      stats.assists_per_award = parseFloat(
        (stats.total_assists / potms.length).toFixed(2)
      );
    }

    res.status(200).json({
      code: 1,
      data: {
        awards: potms,
        statistics: stats,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
      message: 'Player of the Match awards retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching Player of the Match by player id:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving Player of the Match awards',
    });
  }
};

exports.getTopPlayersOfTheMatch = async (req, res) => {
  try {
    const { limit = 20, minAwards = 1 } = req.query;

    const allPotms = await PlayerOfTheMatch.find();

    const playerStats = {};

    allPotms.forEach((potm) => {
      const playerId = potm.player.id;
      if (!playerStats[playerId]) {
        playerStats[playerId] = {
          player: potm.player,
          total_awards: 0,
          total_goals: 0,
          total_assists: 0,
          average_rating: 0,
          awards: [],
        };
      }

      playerStats[playerId].total_awards++;
      playerStats[playerId].total_goals += potm.goals;
      playerStats[playerId].total_assists += potm.assists;
      playerStats[playerId].average_rating += parseFloat(potm.value);
      playerStats[playerId].awards.push({
        match_id: potm.match_id,
        rating: parseFloat(potm.value),
        goals: potm.goals,
        assists: potm.assists,
      });
    });

    Object.keys(playerStats).forEach((playerId) => {
      const stats = playerStats[playerId];
      stats.average_rating = parseFloat(
        (stats.average_rating / stats.total_awards).toFixed(2)
      );
    });

    const topPlayers = Object.values(playerStats)
      .filter((player) => player.total_awards >= parseInt(minAwards))
      .sort((a, b) => b.total_awards - a.total_awards)
      .slice(0, parseInt(limit));

    res.status(200).json({
      code: 1,
      data: topPlayers,
      message: 'Top Players of the Match retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching top Players of the Match:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving top Players of the Match',
    });
  }
};

exports.getPlayerOfTheMatchByCompetitorId = async (req, res) => {
  try {
    const { competitor_id } = req.params;

    const potm = await PlayerOfTheMatch.findOne({ competitor_id });

    if (!potm) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Player of the Match not found for this competitor',
      });
    }

    res.status(200).json({
      code: 1,
      data: potm,
      message: 'Player of the Match by competitor retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching Player of the Match by competitor:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving Player of the Match by competitor',
    });
  }
};

exports.getRecentPlayersOfTheMatch = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const potms = await PlayerOfTheMatch.find()
      .sort({ _id: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      code: 1,
      data: potms,
      message: 'Recent Players of the Match retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching recent Players of the Match:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving recent Players of the Match',
    });
  }
};

exports.getPlayerOfTheMatchStats = async (req, res) => {
  try {
    const { player_id } = req.params;

    const potms = await PlayerOfTheMatch.find({
      'player.id': player_id,
    });

    if (potms.length === 0) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'No Player of the Match awards found for this player',
      });
    }

    const stats = {
      total_awards: potms.length,
      total_goals: 0,
      total_assists: 0,
      average_rating: 0,
      highest_rating: 0,
      lowest_rating: 10,
      by_season: {},
      by_competition: {},
    };

    const ratings = [];

    potms.forEach((potm) => {
      stats.total_goals += potm.goals;
      stats.total_assists += potm.assists;

      const rating = parseFloat(potm.value);
      ratings.push(rating);
      stats.average_rating += rating;

      if (rating > stats.highest_rating) stats.highest_rating = rating;
      if (rating < stats.lowest_rating) stats.lowest_rating = rating;
    });

    stats.average_rating = parseFloat(
      (stats.average_rating / potms.length).toFixed(2)
    );
    stats.goals_per_award = parseFloat(
      (stats.total_goals / potms.length).toFixed(2)
    );
    stats.assists_per_award = parseFloat(
      (stats.total_assists / potms.length).toFixed(2)
    );

    ratings.sort((a, b) => a - b);
    const mid = Math.floor(ratings.length / 2);
    stats.median_rating =
      ratings.length % 2 !== 0
        ? ratings[mid]
        : (ratings[mid - 1] + ratings[mid]) / 2;

    res.status(200).json({
      code: 1,
      data: {
        player: potms[0].player,
        statistics: stats,
        awards_count: potms.length,
        awards: potms.slice(0, 10),
      },
      message: 'Player of the Match statistics retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching Player of the Match stats:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving Player of the Match statistics',
    });
  }
};

exports.bulkUpsertPlayersOfTheMatch = async (req, res) => {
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
      if (!record.match_id) {
        errors.push({ record, error: 'match_id is required' });
        continue;
      }

      operations.push({
        updateOne: {
          filter: { match_id: record.match_id },
          update: { $set: record },
          upsert: true,
        },
      });
    }

    if (operations.length > 0) {
      const bulkResult = await PlayerOfTheMatch.bulkWrite(operations, {
        ordered: false,
      });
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
      message: 'Bulk Players of the Match operation completed',
    });
  } catch (error) {
    console.error('Error in bulk Players of the Match upsert:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error performing bulk Players of the Match operation',
    });
  }
};

exports.getPlayersOfTheMatchByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.params;
    const { limit = 50 } = req.query;

    const allMatches = await Match.find({
      startTimestamp: {
        $gte: Math.floor(new Date(startDate).getTime() / 1000),
        $lt: Math.floor(new Date(endDate).getTime() / 1000) + 86400,
      },
    });

    const matchIds = allMatches.map((match) => match.id);

    const potms = await PlayerOfTheMatch.find({
      match_id: { $in: matchIds },
    }).limit(parseInt(limit));

    const enrichedPotms = potms.map((potm) => {
      const match = allMatches.find((m) => m.id === potm.match_id);
      return {
        ...potm.toObject(),
        match_date: match
          ? new Date(match.startTimestamp * 1000).toISOString()
          : null,
        home_team: match ? match.homeTeam.name : null,
        away_team: match ? match.awayTeam.name : null,
        score: match
          ? `${match.homeScore.current}-${match.awayScore.current}`
          : null,
      };
    });

    res.status(200).json({
      code: 1,
      data: enrichedPotms,
      message: 'Players of the Match by date range retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching Players of the Match by date range:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving Players of the Match by date range',
    });
  }
};

exports.searchPlayersOfTheMatch = async (req, res) => {
  try {
    const { playerName, teamName, minRating } = req.query;
    const { limit = 50 } = req.query;

    let query = {};

    if (playerName) {
      query['player.name'] = { $regex: playerName, $options: 'i' };
    }

    const potms = await PlayerOfTheMatch.find(query).limit(parseInt(limit));

    let filteredPotms = potms;

    if (minRating) {
      filteredPotms = potms.filter(
        (potm) => parseFloat(potm.value) >= parseFloat(minRating)
      );
    }

    if (teamName && filteredPotms.length > 0) {
      const matchIds = filteredPotms.map((potm) => potm.match_id);
      const matches = await Match.find({
        id: { $in: matchIds },
        $or: [
          { 'homeTeam.name': { $regex: teamName, $options: 'i' } },
          { 'awayTeam.name': { $regex: teamName, $options: 'i' } },
        ],
      });

      const filteredMatchIds = matches.map((match) => match.id);
      filteredPotms = filteredPotms.filter((potm) =>
        filteredMatchIds.includes(potm.match_id)
      );
    }

    res.status(200).json({
      code: 1,
      data: filteredPotms,
      message: 'Players of the Match search completed',
    });
  } catch (error) {
    console.error('Error searching Players of the Match:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error searching Players of the Match',
    });
  }
};
