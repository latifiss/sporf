const express = require('express');
const router = express.Router();
const topPlayersController = require('../../../controllers/football/competitions/topPlayers.controller');

router.post('/', topPlayersController.createOrUpdateTopPlayers);
router.get('/', topPlayersController.getTopPlayers);

router.get(
  '/:competition_id/:season_year/:category',
  topPlayersController.getCategoryRankings
);

router.delete(
  '/:competition_id/:season_year/:category',
  topPlayersController.deleteTopPlayers
);

router.post('/batch', async (req, res) => {
  try {
    const { competition_id, season_year, data } = req.body;

    if (!competition_id || !season_year || !data || !Array.isArray(data)) {
      return res.status(400).json({
        success: false,
        message:
          'Missing required fields: competition_id, season_year, data(array)',
      });
    }

    const results = [];

    for (const categoryData of data) {
      const { category, players } = categoryData;

      const result = await TopPlayer.findOneAndUpdate(
        { competition_id, season_year, category },
        {
          competition_id,
          season_year,
          category,
          players: players.map((player, index) => ({
            ...player,
            rank: index + 1,
          })),
        },
        { upsert: true, new: true }
      );

      results.push(result);
    }

    return res.status(200).json({
      success: true,
      message: 'Batch operation completed',
      count: results.length,
      data: results,
    });
  } catch (error) {
    console.error('Batch operation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
});

module.exports = router;
