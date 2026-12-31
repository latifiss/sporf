const express = require('express');
const router = express.Router();
const match = require('../../../controllers/football/players/matches.controller');

router.post('/', match.createMatch);
router.get('/', match.getAllMatches);
router.get('/player/:playerId', match.getMatchesByPlayerId);
router.get('/stats/:playerId', match.getMatchStatsSummary);
router.get('/tournament/:playerId/:tournamentName', match.getMatchesByTournament);
router.get('/team/:playerId/:teamId', match.getMatchesByTeam);
router.get('/recent/:playerId', match.getRecentMatches);
router.put('/:id', match.updateMatch);
router.delete('/:id', match.deleteMatch);

module.exports = router;
