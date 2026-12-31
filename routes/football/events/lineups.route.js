const express = require('express');
const router = express.Router();
const {
  createMatchLineup,
  updateMatchLineup,
  getMatchLineup,
  getTeamLineup,
  getPlayerLineupStatus,
  getLineupsByCompetition,
  getLineupsByTeam,
} = require('../../../controllers/football/events/lineup.controller');

router.post('/', createMatchLineup);
router.put('/:id', updateMatchLineup);
router.get('/match/:id', getMatchLineup);
router.get('/match/:matchId/team/:teamId', getTeamLineup);
router.get('/match/:matchId/player/:playerId', getPlayerLineupStatus);
router.get('/competition/:competitionId', getLineupsByCompetition);
router.get('/team/:teamId', getLineupsByTeam);

module.exports = router;
