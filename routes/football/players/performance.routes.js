const express = require('express');
const router = express.Router();
const {
  createPlayerStats,
  createMultiplePlayerStats,
  updatePlayerStats,
  deletePlayerStats,
  getSinglePlayerStats,
  getTopScorers,
  getTopScorersByCompetition,
  getTopAssists,
  getTopAssistsByCompetition,
  getCleanSheets,
  getCleanSheetsByCompetition,
  getPlayerStatsByPlayerId,
  getPlayerStatsByTeam,
  getPlayerStatsByCompetition,
  getPlayerStatsBySeason,
  searchPlayerStats,
  getCombinedStats,
  getCombinedStatsByCompetition,
  bulkUpdatePlayerStats,
} = require('../../controllers/football/players/performance.controller');

router.post('/', createPlayerStats);
router.post('/multiple', createMultiplePlayerStats);
router.post('/bulk', bulkUpdatePlayerStats);
router.put('/:id', updatePlayerStats);
router.delete('/:id', deletePlayerStats);
router.get('/:id', getSinglePlayerStats);
router.get('/top/scorers', getTopScorers);
router.get(
  '/top/scorers/competition/:competitionId',
  getTopScorersByCompetition
);
router.get('/top/assists', getTopAssists);
router.get(
  '/top/assists/competition/:competitionId',
  getTopAssistsByCompetition
);
router.get('/top/cleansheets', getCleanSheets);
router.get(
  '/top/cleansheets/competition/:competitionId',
  getCleanSheetsByCompetition
);
router.get('/combined/stats', getCombinedStats);
router.get(
  '/combined/stats/competition/:competitionId',
  getCombinedStatsByCompetition
);
router.get('/player/:playerId', getPlayerStatsByPlayerId);
router.get('/team/:teamId', getPlayerStatsByTeam);
router.get('/competition/:competitionId/all', getPlayerStatsByCompetition);
router.get('/season/:season', getPlayerStatsBySeason);
router.get('/search/:query', searchPlayerStats);

module.exports = router;
