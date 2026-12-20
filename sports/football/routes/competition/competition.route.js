const express = require('express');
const router = express.Router();
const {
  createCompetition,
  updateCompetition,
  getSingleCompetition,
  getAllCompetitions,
  getCompetitionsByCountry,
  getCompetitionsBySport,
  searchCompetition,
} = require('../../../controllers/football/competition/competition.controller');

router.post('/', createCompetition);
router.put('/:id', updateCompetition);
router.get('/:id', getSingleCompetition);
router.get('/', getAllCompetitions);
router.get('/country/:country', getCompetitionsByCountry);
router.get('/sport/:sport', getCompetitionsBySport);
router.get('/search/:query', searchCompetition);

module.exports = router;
