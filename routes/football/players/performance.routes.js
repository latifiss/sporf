const express = require('express');
const router = express.Router();
const controller = require('../../../controllers/football/players/performance.controller');

router.post('/', controller.createPlayerStats);
router.post('/multiple', controller.createMultiplePlayerStats);
router.post('/bulk', controller.bulkUpdatePlayerStats);
router.get('/top', controller.getTopPlayers);
router.get('/national/top/scorers', (req, res, next) => { req.query.scope = 'national'; req.query.stat = 'goals'; next(); }, controller.getTopPlayers);
router.get('/national/top/capped', (req, res, next) => { req.query.scope = 'national'; req.query.stat = 'appearances'; next(); }, controller.getTopPlayers);
router.get('/national/player/:playerId', (req, res, next) => { req.query.scope = 'national'; next(); }, controller.getPlayerStatsByPlayerId);
router.get('/combined', controller.getCombinedStats);
router.get('/player/:playerId', controller.getPlayerStatsByPlayerId);
router.get('/team/:teamId', controller.getPlayerStatsByTeam);
router.get('/competition/:competitionId', controller.getPlayerStatsByCompetition);
router.get('/season/:season', controller.getPlayerStatsBySeason);
router.get('/search/:query', controller.searchPlayerStats);
router.get('/:id', controller.getSinglePlayerStats);
router.put('/:id', controller.updatePlayerStats);
router.delete('/:id', controller.deletePlayerStats);

module.exports = router;
