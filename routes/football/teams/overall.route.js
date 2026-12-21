const express = require('express');
const router = express.Router();
const {
  createOverall,
  updateOverall,
  getOverallByTeamId,
  getAllOverall,
  getOverallSummary,
  getTeamBasicInfo,
  getTeamPerformance,
  getTopTeamsByMarketValue,
  getTeamComparison,
  getCoachHistory,
  deleteOverall,
} = require('../../../controllers/football/teams/overall.controller');

router.post('/', createOverall);
router.put('/:id', updateOverall);
router.delete('/:id', deleteOverall);
router.get('/team/:teamId', getOverallByTeamId);
router.get('/', getAllOverall);
router.get('/summary/:teamId', getOverallSummary);
router.get('/info/:teamId', getTeamBasicInfo);
router.get('/performance/:teamId', getTeamPerformance);
router.get('/top/market-value', getTopTeamsByMarketValue);
router.get('/compare/:teamId1/:teamId2', getTeamComparison);
router.get('/coach/:teamId', getCoachHistory);

module.exports = router;
