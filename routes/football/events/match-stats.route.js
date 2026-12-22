const express = require('express');
const router = express.Router();
const {
  createMatchStats,
  updateMatchStats,
  getMatchStats,
  getTeamMatchStats,
  compareMatchStats,
  getTeamSeasonStats,
  deleteMatchStats,
} = require('../../../controllers/football/events/match-stats.controller');

router.post('/', createMatchStats);
router.put('/:matchId', updateMatchStats);
router.delete('/:matchId', deleteMatchStats);
router.get('/match/:matchId', getMatchStats);
router.get('/match/:matchId/team/:teamId', getTeamMatchStats);
router.get('/compare/:matchId', compareMatchStats);
router.get('/team/:teamId/season', getTeamSeasonStats);

module.exports = router;
