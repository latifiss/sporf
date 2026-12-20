const express = require('express');
const router = express.Router();
const {
  createCompetition,
  createMultipleCompetitions,
  updateCompetition,
  getSingleCompetition,
  getAllCompetitions,
  getCompetitionsByCountry,
  getCompetitionsBySport,
  searchCompetitions,
  searchCompetitionsAdvanced,
  getCompetitionStats,
} = require('../../../controllers/basketball/competition/competition.controller');

router.post('/competitions', createCompetition);
router.post('/competitions/batch', createMultipleCompetitions);
router.put('/competitions/:id', updateCompetition);
router.get('/competitions/:id', getSingleCompetition);
router.get('/competitions', getAllCompetitions);
router.get('/competitions/country/:country', getCompetitionsByCountry);
router.get('/competitions/sport/:sport', getCompetitionsBySport);
router.get('/competitions/search', searchCompetitions);
router.get('/competitions/search/advanced', searchCompetitionsAdvanced);
router.get('/competitions/stats', getCompetitionStats);

module.exports = router;
