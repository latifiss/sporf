const express = require('express');
const router = express.Router();
const {
  createMatch,
  updateMatch,
  getSingleMatch,
  getAllMatches,
  getMatchesByCompetition,
  getMatchesByTeam,
  getMatchesByStatus,
  getLiveMatches,
  getMatchesByDate,
  getMatchesByCompetitionByDate,
  getFixturesByTeam,
  getFixturesByCompetition,
  getFixturesByCompetitionByDate,
  getFixturesByDate,
  getResultsByTeam,
  getResultsByCompetition,
  getResultsByCompetitionByDate,
  getResultsByDate,
  getMatchesByMultipleCompetitionByDate,
  getHeadToHeadMatches,
  getFixtureByDateRangeForTeam,
  searchMatches,
  getTeamMatchesFixtures,
  getTeamMatchesResults,
  getLastNumberMatches,
} = require('../../../controllers/football/events/legacy-match.controller');

router.post('/', createMatch);
router.put('/:id', updateMatch);
router.get('/:id', getSingleMatch);
router.get('/', getAllMatches);
router.get('/competition/:competitionId', getMatchesByCompetition);
router.get('/team/:teamId', getMatchesByTeam);
router.get('/status/:status', getMatchesByStatus);
router.get('/live', getLiveMatches);
router.get('/date/:date', getMatchesByDate);
router.get(
  '/competition/:competitionId/date/:date',
  getMatchesByCompetitionByDate,
);
router.get(
  '/multiple-competitions/:competitionIds/date/:date',
  getMatchesByMultipleCompetitionByDate,
);
router.get('/head-to-head/:team1Id/:team2Id', getHeadToHeadMatches);
router.get('/fixtures/team/:teamId', getFixturesByTeam);
router.get('/fixtures/competition/:competitionId', getFixturesByCompetition);
router.get(
  '/fixtures/competition/:competitionId/date/:date',
  getFixturesByCompetitionByDate,
);
router.get('/fixtures/date/:date', getFixturesByDate);
router.get('/fixtures/team/:teamId/range', getFixtureByDateRangeForTeam);
router.get('/results/team/:teamId', getResultsByTeam);
router.get('/results/competition/:competitionId', getResultsByCompetition);
router.get(
  '/results/competition/:competitionId/date/:date',
  getResultsByCompetitionByDate,
);
router.get('/results/date/:date', getResultsByDate);
router.get('/search/:query', searchMatches);
router.get('/team/:teamId/fixtures', getTeamMatchesFixtures);
router.get('/team/:teamId/results', getTeamMatchesResults);
router.get('/team/:teamId/last-matches', getLastNumberMatches);

module.exports = router;
