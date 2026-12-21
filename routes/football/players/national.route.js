const express = require('express');
const router = express.Router();
const {
  createNational,
  updateNational,
  getNationalByPlayerId,
  getAllNationals,
  getTopScorers,
  getMostCapped,
  deleteNational,
} = require('../../../controllers/football/players/national.controller');

router.post('/', createNational);
router.put('/:id', updateNational);
router.delete('/:id', deleteNational);
router.get('/player/:playerId', getNationalByPlayerId);
router.get('/', getAllNationals);
router.get('/top/scorers', getTopScorers);
router.get('/top/capped', getMostCapped);

module.exports = router;
