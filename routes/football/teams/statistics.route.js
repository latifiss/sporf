const express = require('express');
const router = express.Router();
const {
  createStatistics,
  updateStatistics,
  getStatisticsByTeamId,
  getAllStatistics,
  getStatisticsSummary,
  getTopTeamsByStat,
  getTeamComparison,
  getTeamStatsByCategory,
  deleteStatistics,
} = require('../../../controllers/football/teams/statistics.controller');

router.post('/', createStatistics);
router.put('/:id', updateStatistics);
router.delete('/:id', deleteStatistics);
router.get('/team/:teamId', getStatisticsByTeamId);
router.get('/', getAllStatistics);
router.get('/summary/:teamId', getStatisticsSummary);
router.get('/top/:stat', getTopTeamsByStat);
router.get('/compare/:teamId1/:teamId2', getTeamComparison);
router.get('/category/:teamId', getTeamStatsByCategory);

module.exports = router;
