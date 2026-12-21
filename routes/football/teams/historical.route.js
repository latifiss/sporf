const express = require('express');
const router = express.Router();
const {
  createHistorical,
  updateHistorical,
  getHistoricalByTeamId,
  getAllHistorical,
  getHistoricalSummary,
  getHistoricalByCompetition,
  getHistoricalByYearRange,
  getChampionships,
  deleteHistorical,
} = require('../../../controllers/football/teams/historical.controller');

router.post('/', createHistorical);
router.put('/:id', updateHistorical);
router.delete('/:id', deleteHistorical);
router.get('/team/:teamId', getHistoricalByTeamId);
router.get('/', getAllHistorical);
router.get('/summary/:teamId', getHistoricalSummary);
router.get('/competition/:teamId/:competitionName', getHistoricalByCompetition);
router.get('/range/:teamId/:startYear/:endYear', getHistoricalByYearRange);
router.get('/championships/:teamId', getChampionships);

module.exports = router;
