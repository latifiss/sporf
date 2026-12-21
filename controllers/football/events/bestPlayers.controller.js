const BestPlayers = require('../../../models/football/events/bestPlayer.model');

/**
 * Get best players by match ID
 */
exports.getBestPlayersByMatchId = async (req, res) => {
  try {
    const { match_id } = req.params;

    const bestPlayers = await BestPlayers.findOne({ match_id });

    if (!bestPlayers) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Best players not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: bestPlayers,
      message: 'Best players retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching best players:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving best players',
    });
  }
};

/**
 * Get best players for multiple matches
 */
exports.getBestPlayersByMatchIds = async (req, res) => {
  try {
    const { match_ids } = req.body;

    if (!match_ids || !Array.isArray(match_ids)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_ids must be an array',
      });
    }

    const bestPlayers = await BestPlayers.find({
      match_id: { $in: match_ids },
    });

    res.status(200).json({
      code: 1,
      data: bestPlayers,
      message: 'Best players retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching best players by match ids:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving best players',
    });
  }
};

/**
 * Create or update best players for a match
 */
exports.upsertBestPlayers = async (req, res) => {
  try {
    const { match_id } = req.body;

    if (!match_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_id is required',
      });
    }

    // Check if record exists
    const existingRecord = await BestPlayers.findOne({ match_id });

    let result;
    if (existingRecord) {
      // Update existing record
      result = await BestPlayers.findOneAndUpdate({ match_id }, req.body, {
        new: true,
        runValidators: true,
        upsert: false,
      });
    } else {
      // Create new record
      result = new BestPlayers(req.body);
      await result.save();
    }

    res.status(200).json({
      code: 1,
      data: result,
      message: existingRecord
        ? 'Best players updated successfully'
        : 'Best players created successfully',
    });
  } catch (error) {
    console.error('Error upserting best players:', error);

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
        message: 'Duplicate match_id',
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error saving best players',
    });
  }
};

/**
 * Create best players (only if doesn't exist)
 */
exports.createBestPlayers = async (req, res) => {
  try {
    const { match_id } = req.body;

    if (!match_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_id is required',
      });
    }

    // Check if already exists
    const existing = await BestPlayers.findOne({ match_id });
    if (existing) {
      return res.status(409).json({
        code: 0,
        data: null,
        message: 'Best players already exist for this match',
      });
    }

    const bestPlayers = new BestPlayers(req.body);
    await bestPlayers.save();

    res.status(201).json({
      code: 1,
      data: bestPlayers,
      message: 'Best players created successfully',
    });
  } catch (error) {
    console.error('Error creating best players:', error);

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
        message: 'Duplicate match_id',
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error creating best players',
    });
  }
};

/**
 * Update best players by match ID
 */
exports.updateBestPlayers = async (req, res) => {
  try {
    const { match_id } = req.params;

    const bestPlayers = await BestPlayers.findOneAndUpdate(
      { match_id },
      req.body,
      {
        new: true,
        runValidators: true,
        upsert: false,
      }
    );

    if (!bestPlayers) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Best players not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: bestPlayers,
      message: 'Best players updated successfully',
    });
  } catch (error) {
    console.error('Error updating best players:', error);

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
      message: 'Error updating best players',
    });
  }
};

/**
 * Delete best players by match ID
 */
exports.deleteBestPlayers = async (req, res) => {
  try {
    const { match_id } = req.params;

    const bestPlayers = await BestPlayers.findOneAndDelete({ match_id });

    if (!bestPlayers) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Best players not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: null,
      message: 'Best players deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting best players:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error deleting best players',
    });
  }
};

/**
 * Get top performers across all matches
 */
exports.getTopPerformers = async (req, res) => {
  try {
    const { limit = 10, minRating = 7.0, team, competition } = req.query;

    // Get all best players records
    const allBestPlayers = await BestPlayers.find();

    // Extract and flatten all performers
    let allPerformers = [];

    allBestPlayers.forEach((bp) => {
      // Add home team players
      if (bp.bestHomeTeamPlayers && Array.isArray(bp.bestHomeTeamPlayers)) {
        bp.bestHomeTeamPlayers.forEach((player) => {
          allPerformers.push({
            match_id: bp.match_id,
            isHome: true,
            ...player.toObject(),
          });
        });
      }

      // Add away team players
      if (bp.bestAwayTeamPlayers && Array.isArray(bp.bestAwayTeamPlayers)) {
        bp.bestAwayTeamPlayers.forEach((player) => {
          allPerformers.push({
            match_id: bp.match_id,
            isHome: false,
            ...player.toObject(),
          });
        });
      }
    });

    // Filter by minimum rating
    const filteredPerformers = allPerformers.filter((p) => {
      const rating = parseFloat(p.value);
      return !isNaN(rating) && rating >= parseFloat(minRating);
    });

    // Sort by rating (highest first)
    filteredPerformers.sort((a, b) => {
      const ratingA = parseFloat(a.value);
      const ratingB = parseFloat(b.value);
      return ratingB - ratingA;
    });

    // Apply limit
    const topPerformers = filteredPerformers.slice(0, parseInt(limit));

    // Group by player for statistics
    const playerStats = {};
    topPerformers.forEach((performer) => {
      const playerId = performer.player.id;
      if (!playerStats[playerId]) {
        playerStats[playerId] = {
          player: performer.player,
          total_appearances: 0,
          average_rating: 0,
          total_goals: 0,
          total_assists: 0,
          matches: [],
        };
      }

      playerStats[playerId].total_appearances++;
      playerStats[playerId].total_goals += performer.goals || 0;
      playerStats[playerId].total_assists += performer.assists || 0;
      playerStats[playerId].matches.push({
        match_id: performer.match_id,
        rating: parseFloat(performer.value),
        goals: performer.goals,
        assists: performer.assists,
        isHome: performer.isHome,
      });
    });

    // Calculate average ratings
    Object.keys(playerStats).forEach((playerId) => {
      const stats = playerStats[playerId];
      const totalRating = stats.matches.reduce(
        (sum, match) => sum + match.rating,
        0
      );
      stats.average_rating = totalRating / stats.matches.length;
    });

    // Convert to array and sort by average rating
    const topPlayers = Object.values(playerStats).sort(
      (a, b) => b.average_rating - a.average_rating
    );

    res.status(200).json({
      code: 1,
      data: {
        performers: topPerformers.slice(0, 50), // Limit detailed performers
        player_stats: topPlayers,
        total_players: Object.keys(playerStats).length,
        total_performances: filteredPerformers.length,
      },
      message: 'Top performers retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting top performers:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving top performers',
    });
  }
};

/**
 * Get best players by player ID (across all matches)
 */
exports.getPlayerPerformances = async (req, res) => {
  try {
    const { player_id } = req.params;

    const allBestPlayers = await BestPlayers.find();

    const performances = [];

    allBestPlayers.forEach((bp) => {
      // Check home team players
      if (bp.bestHomeTeamPlayers && Array.isArray(bp.bestHomeTeamPlayers)) {
        const homePlayer = bp.bestHomeTeamPlayers.find(
          (p) => p.player.id === player_id
        );
        if (homePlayer) {
          performances.push({
            match_id: bp.match_id,
            isHome: true,
            ...homePlayer.toObject(),
          });
        }
      }

      // Check away team players
      if (bp.bestAwayTeamPlayers && Array.isArray(bp.bestAwayTeamPlayers)) {
        const awayPlayer = bp.bestAwayTeamPlayers.find(
          (p) => p.player.id === player_id
        );
        if (awayPlayer) {
          performances.push({
            match_id: bp.match_id,
            isHome: false,
            ...awayPlayer.toObject(),
          });
        }
      }
    });

    if (performances.length === 0) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'No performances found for this player',
      });
    }

    // Calculate statistics
    const stats = {
      total_matches: performances.length,
      average_rating: 0,
      total_goals: 0,
      total_assists: 0,
      home_matches: 0,
      away_matches: 0,
    };

    performances.forEach((p) => {
      stats.total_goals += p.goals || 0;
      stats.total_assists += p.assists || 0;
      stats.average_rating += parseFloat(p.value) || 0;
      if (p.isHome) stats.home_matches++;
      else stats.away_matches++;
    });

    stats.average_rating = stats.average_rating / performances.length;

    res.status(200).json({
      code: 1,
      data: {
        performances,
        statistics: stats,
      },
      message: 'Player performances retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting player performances:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving player performances',
    });
  }
};

/**
 * Bulk create/update best players
 */
exports.bulkUpsertBestPlayers = async (req, res) => {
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
      const bulkResult = await BestPlayers.bulkWrite(operations, {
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
      message: 'Bulk operation completed',
    });
  } catch (error) {
    console.error('Error in bulk upsert:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error performing bulk operation',
    });
  }
};
