const TopPlayer = require('../../../models/football/competitions/top-players.model');

exports.createOrUpdateTopPlayers = async (req, res) => {
  try {
    const { competition_id, season_year, category, players } = req.body;

    if (!competition_id || !season_year || !category || !players) {
      return res.status(400).json({
        success: false,
        message:
          'Missing required fields: competition_id, season_year, category, players',
      });
    }

    const existingData = await TopPlayer.findOne({
      competition_id,
      season_year,
      category,
    });

    let result;

    if (existingData) {
      existingData.players = players;
      result = await existingData.save();

      return res.status(200).json({
        success: true,
        message: 'Top players data updated successfully',
        data: result,
      });
    } else {
      result = await TopPlayer.create({
        competition_id,
        season_year,
        category,
        players: players.map((player, index) => ({
          ...player,
          rank: index + 1,
        })),
      });

      return res.status(201).json({
        success: true,
        message: 'Top players data created successfully',
        data: result,
      });
    }
  } catch (error) {
    console.error('Error creating/updating top players:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getTopPlayers = async (req, res) => {
  try {
    const { competition_id, season_year, category, limit = 10 } = req.query;

    const query = {};
    if (competition_id) query.competition_id = competition_id;
    if (season_year) query.season_year = season_year;
    if (category) query.category = category;

    const result = await TopPlayer.find(query)
      .populate('competition_id', 'name slug')
      .limit(parseInt(limit));

    if (!result || result.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No top players data found',
      });
    }

    return res.status(200).json({
      success: true,
      count: result.length,
      data: result,
    });
  } catch (error) {
    console.error('Error fetching top players:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.getCategoryRankings = async (req, res) => {
  try {
    const { competition_id, season_year, category } = req.params;

    const result = await TopPlayer.findOne({
      competition_id,
      season_year,
      category,
    }).populate('competition_id', 'name slug');

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'No rankings found for this category',
      });
    }

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error fetching category rankings:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.deleteTopPlayers = async (req, res) => {
  try {
    const { competition_id, season_year, category } = req.params;

    const result = await TopPlayer.findOneAndDelete({
      competition_id,
      season_year,
      category,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Top players data not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Top players data deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting top players:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};
