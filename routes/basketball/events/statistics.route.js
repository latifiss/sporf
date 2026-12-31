const express = require('express');
const controller = require('../../../controllers/basketball/events/statistics.controller');
const router = express.Router();

router.post('/statistics/batch', controller.createMultipleStatistics);
router.post('/statistics', controller.createStatistics);
router.get('/statistics/search', controller.searchStatistics);
router.get('/statistics/summary/match/:matchId', controller.getStatisticsSummary);
router.get('/statistics/summary/team/:teamId', controller.getTeamStatisticsSummary);
router.get('/statistics/match/:matchId', controller.getStatisticsByMatch);
router.get('/statistics/team/:teamId', controller.getStatisticsByTeam);
router.get('/statistics/competition/:competitionId', controller.getStatisticsByCompetition);
router.get('/statistics/:id', controller.getStatisticsById);
router.put('/statistics/:id', controller.updateStatistics);
router.delete('/statistics/:id', controller.deleteStatistics);

module.exports = router;
