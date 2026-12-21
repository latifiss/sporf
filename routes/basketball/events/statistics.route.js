const express = require('express');
const router = express.Router();
const {
  createStatistics,
  createMultipleStatistics,
  updateStatistics,
  getStatisticsById,
  getStatisticsByMatch,
  getStatisticsByTeam,
  getStatisticsByCompetition,
  searchStatistics,
  getStatisticsSummary,
  getTeamStatisticsSummary,
  deleteStatistics,
} = require('../../basketball/match/statistics.route');

router.post('/statistics', createStatistics);
router.post('/statistics/batch', createMultipleStatistics);
router.put('/statistics/:id', updateStatistics);
router.get('/statistics/:id', getStatisticsById);
router.get('/statistics/match/:matchId', getStatisticsByMatch);
router.get('/statistics/team/:teamId', getStatisticsByTeam);
router.get(
  '/statistics/competition/:competitionId',
  getStatisticsByCompetition
);
router.get('/statistics/search', searchStatistics);
router.get('/statistics/summary/match/:matchId', getStatisticsSummary);
router.get('/statistics/summary/team/:teamId', getTeamStatisticsSummary);
router.delete('/statistics/:id', deleteStatistics);

module.exports = router;
