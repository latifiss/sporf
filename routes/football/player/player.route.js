const express = require('express');
const router = express.Router();
const {
  createPlayer,
  updatePlayer,
  getPlayer,
  getAllPlayers,
  getPlayersByTeam,
  getPlayersByPosition,
  getPlayersByCountry,
  searchPlayers,
  deletePlayer,
  getPlayersByAttribute,
  getTopPlayersByMarketValue,
} = require('../../../controllers/football/player/player.controller');

router.post('/', createPlayer);
router.put('/:id', updatePlayer);
router.delete('/:id', deletePlayer);
router.get('/:id', getPlayer);
router.get('/', getAllPlayers);
router.get('/team/:teamId', getPlayersByTeam);
router.get('/position/:position', getPlayersByPosition);
router.get('/country/:country', getPlayersByCountry);
router.get('/search/:query', searchPlayers);
router.get('/attribute/:attribute/:minValue', getPlayersByAttribute);
router.get('/top/market-value', getTopPlayersByMarketValue);

module.exports = router;
