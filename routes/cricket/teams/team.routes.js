const express = require('express');
const {
  createTeam,
  createMultipleTeams,
  updateTeam,
  getSingleTeam,
  getAllTeams,
  getTeamsByCountry,
  getTeamsByLeague,
} = require('../../../controllers/cricket/teams/team.controller');

const router = express.Router();

router.post('/', createTeam);
router.post('/multiple', createMultipleTeams);
router.put('/:id', updateTeam);
router.get('/:id', getSingleTeam);
router.get('/', getAllTeams);
router.get('/country/:country', getTeamsByCountry);
router.get('/league/:league', getTeamsByLeague);

module.exports = router;
