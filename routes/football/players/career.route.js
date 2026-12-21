const express = require('express');
const router = express.Router();
const {
  createCareer,
  updateCareer,
  getCareerByPlayerId,
  getAllCareers,
  getCareersByTeam,
  getCareersByYear,
  getCareerStatsSummary,
  deleteCareer,
} = require('../../../controllers/football/players/career.controller');

router.post('/', createCareer);
router.put('/:id', updateCareer);
router.delete('/:id', deleteCareer);
router.get('/player/:playerId', getCareerByPlayerId);
router.get('/', getAllCareers);
router.get('/team/:teamName', getCareersByTeam);
router.get('/year/:year', getCareersByYear);
router.get('/stats/:playerId', getCareerStatsSummary);

module.exports = router;
