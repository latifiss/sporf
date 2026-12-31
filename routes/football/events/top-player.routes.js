const express = require('express');
const router = express.Router();
const topPlayerController = require('../../../controllers/football/events/top-player.controller');

// General event player rankings and performance statistics.
router.get('/match/:match_id', topPlayerController.getBestPlayersByMatchId);
router.post('/batch', topPlayerController.getBestPlayersByMatchIds);
router.post('/', topPlayerController.upsertBestPlayers);
router.post('/create', topPlayerController.createBestPlayers);
router.put('/match/:match_id', topPlayerController.updateBestPlayers);
router.delete('/match/:match_id', topPlayerController.deleteBestPlayers);
router.get('/top-performers', topPlayerController.getTopPerformers);
router.get('/player/:player_id', topPlayerController.getPlayerPerformances);
router.post('/bulk', topPlayerController.bulkUpsertBestPlayers);

// Player of the Match is a ranking/recognition type within top-player.
router.get('/player-of-the-match/match/:match_id', topPlayerController.getPlayerOfTheMatchByMatchId);
router.post('/player-of-the-match/batch', topPlayerController.getPlayersOfTheMatchByMatchIds);
router.post('/player-of-the-match', topPlayerController.upsertPlayerOfTheMatch);
router.post('/player-of-the-match/create', topPlayerController.createPlayerOfTheMatch);
router.put('/player-of-the-match/match/:match_id', topPlayerController.updatePlayerOfTheMatch);
router.delete('/player-of-the-match/match/:match_id', topPlayerController.deletePlayerOfTheMatch);
router.get('/player-of-the-match/player/:player_id', topPlayerController.getPlayerOfTheMatchByPlayerId);
router.get('/player-of-the-match/player/:player_id/stats', topPlayerController.getPlayerOfTheMatchStats);
router.get('/player-of-the-match/top-players', topPlayerController.getTopPlayersOfTheMatch);
router.get('/player-of-the-match/competitor/:competitor_id', topPlayerController.getPlayerOfTheMatchByCompetitorId);
router.get('/player-of-the-match/recent', topPlayerController.getRecentPlayersOfTheMatch);
router.get('/player-of-the-match/date-range/:startDate/:endDate', topPlayerController.getPlayersOfTheMatchByDateRange);
router.get('/player-of-the-match/search', topPlayerController.searchPlayersOfTheMatch);
router.post('/player-of-the-match/bulk', topPlayerController.bulkUpsertPlayersOfTheMatch);

module.exports = router;
