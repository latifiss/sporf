const express = require('express');
const router = express.Router();
const rugbyPlayerController = require('../../../controllers/rugby/players/player.controller');

router.post('/', rugbyPlayerController.createPlayer);
router.post('/bulk', rugbyPlayerController.createMultiplePlayers);

router.put('/:id', rugbyPlayerController.updatePlayer);

router.get('/', rugbyPlayerController.getAllPlayers);
router.get('/:id', rugbyPlayerController.getPlayer);
router.get('/team/:team_id', rugbyPlayerController.getPlayersByTeam);
router.get('/position/:position', rugbyPlayerController.getPlayersByPosition);
router.get('/country/:country', rugbyPlayerController.getPlayersByCountry);

router.get('/search/query', rugbyPlayerController.searchPlayers);

router.delete('/:id', rugbyPlayerController.deletePlayer);

module.exports = router;
