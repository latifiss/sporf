const express = require('express');
const router = express.Router();
const statisticsController = require('../../../controllers/football/events/statistics.controller');

// Match-level statistics and period/group breakdowns.
router.get('/match/:match_id', statisticsController.getMatchStatisticsByMatchId);
router.post('/batch', statisticsController.getStatisticsByMatchIds);
router.post('/', statisticsController.upsertMatchStatistics);
router.post('/create', statisticsController.createMatchStatistics);
router.put('/match/:match_id', statisticsController.updateMatchStatistics);
router.delete('/match/:match_id', statisticsController.deleteMatchStatistics);
router.get('/match/:match_id/period', statisticsController.getStatisticsByPeriod);
router.get('/match/:match_id/group', statisticsController.getStatisticsByGroup);
router.get('/match/:match_id/stat', statisticsController.getSpecificStat);
router.get('/match/:match_id/team/:team', statisticsController.getTeamStatistics);
router.get('/match/:match_id/compare', statisticsController.compareTeamStats);
router.get('/match/:match_id/summary', statisticsController.getStatisticsSummary);

// Player/team comparison and competition aggregates.
router.get('/team/:team_id/performance', statisticsController.getTeamPerformanceStats);
router.get('/competition/:competitionId/average', statisticsController.getLeagueAverageStats);
router.post('/bulk', statisticsController.bulkUpsertMatchStatistics);
router.get('/search', statisticsController.searchStatistics);

// Team-oriented compatibility endpoints from the former match-stats domain.
router.put('/:matchId', statisticsController.updateMatchStats);
router.delete('/:matchId', statisticsController.deleteMatchStats);
router.get('/match/:matchId/team/:teamId', statisticsController.getTeamMatchStats);
router.get('/compare/:matchId', statisticsController.compareMatchStats);
router.get('/team/:teamId/season', statisticsController.getTeamSeasonStats);

module.exports = router;
