const express = require('express');
const router = express.Router();
const {
  createTeam,
  createMultipleTeams,
  updateTeam,
  getSingleTeam,
  getAllTeams,
  getTeamsByCountry,
  getTeamByLeague,
  searchTeam,
} = require('../../../controllers/football/teams/team.controller');

router.post('/', createTeam);
router.post('/multiple', createMultipleTeams);
router.put('/:id', updateTeam);
router.get('/:id', getSingleTeam);
router.get('/', getAllTeams);
router.get('/country/:country', getTeamsByCountry);
router.get('/league/:league', getTeamByLeague);
router.get('/search/:query', searchTeam);

module.exports = router;
