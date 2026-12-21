const express = require('express');
const router = express.Router();
const {
  createSquad,
  updateSquad,
  getSquadByTeamId,
  getAllSquads,
  getSquadSummary,
  getPlayersByPosition,
  getTopScorers,
  getMostValuablePlayers,
  deleteSquad,
} = require('../../../controllers/football/teams/squad.controller');

router.post('/', createSquad);
router.put('/:id', updateSquad);
router.delete('/:id', deleteSquad);
router.get('/team/:teamId', getSquadByTeamId);
router.get('/', getAllSquads);
router.get('/summary/:teamId', getSquadSummary);
router.get('/position/:teamId/:position', getPlayersByPosition);
router.get('/scorers/:teamId', getTopScorers);
router.get('/valuable/:teamId', getMostValuablePlayers);

module.exports = router;
