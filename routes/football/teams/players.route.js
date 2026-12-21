const express = require('express');
const router = express.Router();
const {
  createTeamPlayers,
  updateTeamPlayers,
  getTeamPlayersByTeamId,
  getAllTeamPlayers,
  getTeamPlayersSummary,
  getPlayersByPosition,
  getPlayersByCountry,
  getTopPlayersByMarketValue,
  getYoungestPlayers,
  deleteTeamPlayers,
} = require('../../../controllers/football/teams/players.controller');

router.post('/', createTeamPlayers);
router.put('/:id', updateTeamPlayers);
router.delete('/:id', deleteTeamPlayers);
router.get('/team/:teamId', getTeamPlayersByTeamId);
router.get('/', getAllTeamPlayers);
router.get('/summary/:teamId', getTeamPlayersSummary);
router.get('/position/:teamId/:position', getPlayersByPosition);
router.get('/country/:teamId/:countryName', getPlayersByCountry);
router.get('/top/:teamId', getTopPlayersByMarketValue);
router.get('/youngest/:teamId', getYoungestPlayers);

module.exports = router;
