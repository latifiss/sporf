const express = require('express');
const router = express.Router();
const {
  createHonour,
  updateHonour,
  getHonoursByTeamId,
  getAllHonours,
  getHonoursSummary,
  getHonoursByCompetition,
  getLatestHonours,
  getTotalTitles,
  getHonoursTimeline,
  deleteHonour,
} = require('../../../controllers/football/teams/honours.controller');

router.post('/', createHonour);
router.put('/:id', updateHonour);
router.delete('/:id', deleteHonour);
router.get('/team/:teamId', getHonoursByTeamId);
router.get('/', getAllHonours);
router.get('/summary/:teamId', getHonoursSummary);
router.get('/competition/:teamId/:competitionName', getHonoursByCompetition);
router.get('/latest/:teamId', getLatestHonours);
router.get('/total/:teamId', getTotalTitles);
router.get('/timeline/:teamId', getHonoursTimeline);

module.exports = router;
