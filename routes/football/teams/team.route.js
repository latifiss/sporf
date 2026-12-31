const express = require('express');
const router = express.Router();
const team = require('../../../controllers/football/teams/team.controller');
const squad = require('../../../controllers/football/teams/squad.controller');
const honours = require('../../../controllers/football/teams/honours.controller');
const statistics = require('../../../controllers/football/teams/statistics.controller');

router.post('/multiple', team.createMultipleTeams);
router.post('/', team.createTeam);
router.put('/:id', team.updateTeam);
router.get('/country/:country', team.getTeamsByCountry);
router.get('/league/:league', team.getTeamByLeague);
router.get('/search/:query', team.searchTeam);
router.get('/', team.getAllTeams);
router.get('/:id', team.getSingleTeam);

router.post('/squad', squad.createSquad);
router.put('/squad/:id', squad.updateSquad);
router.delete('/squad/:id', squad.deleteSquad);
router.get('/squad', squad.getAllSquads);
router.get('/squad/team/:teamId', squad.getSquadByTeamId);
router.get('/squad/summary/:teamId', squad.getSquadSummary);
router.get('/squad/position/:teamId/:position', squad.getPlayersByPosition);
router.get('/squad/valuable/:teamId', squad.getMostValuablePlayers);

router.post('/honours', honours.createHonour);
router.put('/honours/:id', honours.updateHonour);
router.delete('/honours/:id', honours.deleteHonour);
router.get('/honours', honours.getAllHonours);
router.get('/honours/team/:teamId', honours.getHonoursByTeamId);
router.get('/honours/summary/:teamId', honours.getHonoursSummary);
router.get('/honours/competition/:teamId/:competitionName', honours.getHonoursByCompetition);
router.get('/honours/latest/:teamId', honours.getLatestHonours);
router.get('/honours/total/:teamId', honours.getTotalTitles);
router.get('/honours/timeline/:teamId', honours.getHonoursTimeline);

router.post('/statistics', statistics.createStatistics);
router.put('/statistics/:id', statistics.updateStatistics);
router.delete('/statistics/:id', statistics.deleteStatistics);
router.get('/statistics', statistics.getAllStatistics);
router.get('/statistics/team/:teamId', statistics.getStatisticsByTeamId);
router.get('/statistics/summary/:teamId', statistics.getStatisticsSummary);
router.get('/statistics/top/:stat', statistics.getTopTeamsByStat);
router.get('/statistics/compare/:teamId1/:teamId2', statistics.getTeamComparison);
router.get('/statistics/category/:teamId', statistics.getTeamStatsByCategory);

module.exports = router;
