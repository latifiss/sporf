const express = require('express');
const router = express.Router();
const {
  createMatch,
  updateMatch,
  getMatchesByPlayerId,
  getAllMatches,
  getMatchStatsSummary,
  getMatchesByTournament,
  getMatchesByTeam,
  getRecentMatches,
  deleteMatch,
} = require('../../../controllers/football/players/matches.controller');

router.post('/', createMatch);
router.put('/:id', updateMatch);
router.delete('/:id', deleteMatch);
router.get('/player/:playerId', getMatchesByPlayerId);
router.get('/', getAllMatches);
router.get('/stats/:playerId', getMatchStatsSummary);
router.get('/tournament/:playerId/:tournamentName', getMatchesByTournament);
router.get('/team/:playerId/:teamId', getMatchesByTeam);
router.get('/recent/:playerId', getRecentMatches);

module.exports = router;
