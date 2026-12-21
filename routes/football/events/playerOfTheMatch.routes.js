const express = require('express');
const router = express.Router();
const playerOfTheMatchController = require('../../../controllers/football/events/playerOfTheMatch.controller');

router.get(
  '/match/:match_id',
  playerOfTheMatchController.getPlayerOfTheMatchByMatchId
);

router.post(
  '/batch',
  playerOfTheMatchController.getPlayersOfTheMatchByMatchIds
);

router.post('/', playerOfTheMatchController.upsertPlayerOfTheMatch);

router.post('/create', playerOfTheMatchController.createPlayerOfTheMatch);

router.put(
  '/match/:match_id',
  playerOfTheMatchController.updatePlayerOfTheMatch
);

router.delete(
  '/match/:match_id',
  playerOfTheMatchController.deletePlayerOfTheMatch
);

router.get(
  '/player/:player_id',
  playerOfTheMatchController.getPlayerOfTheMatchByPlayerId
);

router.get(
  '/player/:player_id/stats',
  playerOfTheMatchController.getPlayerOfTheMatchStats
);

router.get('/top-players', playerOfTheMatchController.getTopPlayersOfTheMatch);

router.get(
  '/competitor/:competitor_id',
  playerOfTheMatchController.getPlayerOfTheMatchByCompetitorId
);

router.get('/recent', playerOfTheMatchController.getRecentPlayersOfTheMatch);

router.get(
  '/date-range/:startDate/:endDate',
  playerOfTheMatchController.getPlayersOfTheMatchByDateRange
);

router.get('/search', playerOfTheMatchController.searchPlayersOfTheMatch);

router.post('/bulk', playerOfTheMatchController.bulkUpsertPlayersOfTheMatch);

module.exports = router;
