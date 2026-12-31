const express = require('express');
const router = express.Router();
// Canonical resource name: event. Provider and persistence fields retain their legacy match naming.
const matchController = require('../../../controllers/football/events/legacy-match.controller');

router.post('/batch', matchController.getMatchesByIds);
router.post('/', matchController.upsertMatch);
router.post('/create', matchController.createMatch);
router.post('/bulk', matchController.bulkUpsertMatches);

router.put('/:id', matchController.updateMatch);
router.put('/:id/score', matchController.updateMatchScore);
router.put('/:id/status', matchController.updateMatchStatus);

router.delete('/:id', matchController.deleteMatch);

router.get('/', matchController.getAllMatches);
router.get('/results', matchController.getResults);
router.get('/fixtures', matchController.getFixtures);
router.get('/live', matchController.getLiveMatches);
router.get('/today', matchController.getTodayMatches);
router.get('/tomorrow', matchController.getTomorrowMatches);
router.get('/yesterday', matchController.getYesterdayMatches);
router.get('/search', matchController.searchMatches);

router.get('/date/:date', matchController.getMatchesByDate);
router.get('/date/:date/key', matchController.getKeyMatchesByDate);
router.get('/status/:status', matchController.getMatchesByStatus);
router.get(
  '/status/:status/date/:date',
  matchController.getMatchesByStatusByDate,
);

// COMPETITION ROUTES - SPECIFIC FIRST
router.get(
  '/competition/:competitionId/fixtures',
  matchController.getFixturesByCompetition,
);
router.get(
  '/competition/:competitionId/results',
  matchController.getResultsByCompetition,
);
router.get(
  '/competition/:competitionId/date/:date',
  matchController.getMatchesByCompetitionByDate,
);
router.get(
  '/competition/:competitionId/round/:round',
  matchController.getMatchesByRound,
);
// GENERIC COMPETITION ROUTE LAST
router.get(
  '/competition/:competitionId',
  matchController.getMatchesByCompetition,
);

// OTHER ROUTES
router.get('/country/:country', matchController.getMatchesByCountry);
router.get('/venue/:venueId', matchController.getMatchesByVenue);
router.get('/referee/:refereeId', matchController.getMatchesByReferee);
router.get(
  '/date-range/:startDate/:endDate',
  matchController.getMatchesByDateRange,
);
router.get(
  '/head-to-head/:team1Id/:team2Id',
  matchController.getHeadToHeadMatches,
);

// TEAM ROUTES - SPECIFIC FIRST
router.get(
  '/team/:teamId/competition/:competitionId/fixtures',
  matchController.getFixturesByTeamByCompetition,
);
router.get(
  '/team/:teamId/competition/:competitionId/results',
  matchController.getResultsByTeamByCompetition,
);
router.get(
  '/team/:teamId/competition/:competitionId/stats',
  matchController.getTeamCompetitionStats,
);
router.get('/team/:teamId/statistics', matchController.getTeamStatistics);
router.get('/team/:teamId/form', matchController.getTeamForm);
router.get('/team/:teamId/home', matchController.getHomeMatchesByTeam);
router.get('/team/:teamId/away', matchController.getAwayMatchesByTeam);
router.get('/team/:teamId/upcoming', matchController.getTeamUpcomingFixtures);
router.get('/team/:teamId/recent', matchController.getTeamRecentResults);
router.get('/team/:teamId/fixtures', matchController.getFixturesByTeam);
router.get('/team/:teamId/results', matchController.getResultsByTeam);
router.get('/team/:teamId/all', matchController.getMatchesByTeam);
// GENERIC TEAM ROUTE LAST
router.get('/team/:teamId', matchController.getMatchesByTeam);

// MATCH ID ROUTES
router.get('/:id/summary', matchController.getMatchStatisticsSummary);
router.get('/:id', matchController.getSingleMatch);

module.exports = router;
