const express = require('express');
const controller = require('../../../../controllers/football/competitions/standings/standing.controller');
const router = express.Router();

router.post('/', controller.createStanding);
router.get('/', controller.getAllStandings);
router.get('/competition/:competitionId', controller.getStandingsByCompetition);
router.get('/competition/:competitionId/season/:season', controller.getStandingsByCompetitionAndSeason);
router.get('/competition/:competitionId/season/:season/type/:type', controller.getStandingsByType);
router.get('/competition/:competitionId/season/:season/team/:teamId', controller.getTeamStanding);
router.get('/:id', controller.getSingleStanding);
router.put('/:id', controller.updateStanding);
router.delete('/:id', controller.deleteStanding);

module.exports = router;
