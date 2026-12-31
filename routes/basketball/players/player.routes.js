const express = require('express');
const {
  createPlayer,
  createMultiplePlayers,
  updatePlayer,
  getPlayer,
  getAllPlayers,
  getPlayersByTeam,
  getPlayersByPosition,
  getPlayersByCountry,
  searchPlayers,
  deletePlayer,
} = require('../../../controllers/basketball/players/player.controller');

const router = express.Router();

router.post('/', createPlayer);
router.post('/multiple', createMultiplePlayers);
router.put('/:id', updatePlayer);
router.get('/:id', getPlayer);
router.get('/', getAllPlayers);
router.get('/team/:teamId', getPlayersByTeam);
router.get('/position/:position', getPlayersByPosition);
router.get('/country/:country', getPlayersByCountry);
router.get('/search/:query', searchPlayers);
router.delete('/:id', deletePlayer);

module.exports = router;
