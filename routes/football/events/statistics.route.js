const express = require('express');
const router = express.Router();
const matchStatisticsController = require('../../../controllers/football/events/statistics.controller');

router.get(
  '/match/:match_id',
  matchStatisticsController.getMatchStatisticsByMatchId
);

router.post('/batch', matchStatisticsController.getStatisticsByMatchIds);

router.post('/', matchStatisticsController.upsertMatchStatistics);

router.post('/create', matchStatisticsController.createMatchStatistics);

router.put('/match/:match_id', matchStatisticsController.updateMatchStatistics);

router.delete(
  '/match/:match_id',
  matchStatisticsController.deleteMatchStatistics
);

router.get(
  '/match/:match_id/period',
  matchStatisticsController.getStatisticsByPeriod
);

router.get(
  '/match/:match_id/group',
  matchStatisticsController.getStatisticsByGroup
);

router.get('/match/:match_id/stat', matchStatisticsController.getSpecificStat);

router.get(
  '/match/:match_id/team/:team',
  matchStatisticsController.getTeamStatistics
);

router.get(
  '/match/:match_id/compare',
  matchStatisticsController.compareTeamStats
);

router.get(
  '/match/:match_id/summary',
  matchStatisticsController.getStatisticsSummary
);

router.get(
  '/team/:team_id/performance',
  matchStatisticsController.getTeamPerformanceStats
);

router.get(
  '/competition/:competitionId/average',
  matchStatisticsController.getLeagueAverageStats
);

router.post('/bulk', matchStatisticsController.bulkUpsertMatchStatistics);

router.get('/search', matchStatisticsController.searchStatistics);

module.exports = router;
