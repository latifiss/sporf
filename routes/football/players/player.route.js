const express = require('express');
const router = express.Router();

router.use('/career', require('./career.route'));
router.use('/matches', require('./matches.routes'));
router.use('/performance', require('./performance.routes'));
router.use('/transfers', require('./transfer.route'));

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
  updatePlayerAvailability,
  getPlayersByAvailability,
  addPlayerInjury,
  updatePlayerInjury,
} = require('../../../controllers/football/players/player.controller');

router.post('/', createPlayer);
router.get('/team/:teamId/status/:status', getPlayersByAvailability);
router.get('/team/:teamId', getPlayersByTeam);
router.put('/:id/availability', updatePlayerAvailability);
router.post('/:id/injuries', addPlayerInjury);
router.put('/:id/injuries/:injuryId', updatePlayerInjury);
router.get('/position/:position', getPlayersByPosition);
router.get('/country/:country', getPlayersByCountry);
router.get('/search/:query', searchPlayers);
router.get('/attribute/:attribute/:minValue', getPlayersByAttribute);
router.get('/top/market-value', getTopPlayersByMarketValue);
router.get('/', getAllPlayers);
router.get('/:id', getPlayer);
router.put('/:id', updatePlayer);
router.delete('/:id', deletePlayer);

module.exports = router;
