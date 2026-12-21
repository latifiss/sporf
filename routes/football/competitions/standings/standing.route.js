const express = require('express');
const router = express.Router();
const {
  createStanding,
  updateStanding,
  getSingleStanding,
  getAllStandings,
  getStandingsByCompetition,
  getStandingsByCompetitionAndSeason,
  getStandingsByType,
  getTeamStanding,
} = require('../../../../controllers/football/competitions/standings/standing.controller');

router.post('/', createStanding);
router.put('/:id', updateStanding);
router.get('/:id', getSingleStanding);
router.get('/', getAllStandings);
router.get('/competition/:competitionId', getStandingsByCompetition);
router.get(
  '/competition/:competitionId/season/:season',
  getStandingsByCompetitionAndSeason
);
router.get(
  '/competition/:competitionId/season/:season/type/:type',
  getStandingsByType
);
router.get(
  '/competition/:competitionId/season/:season/team/:teamId',
  getTeamStanding
);

module.exports = router;
