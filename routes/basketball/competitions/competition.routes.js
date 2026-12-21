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
} = require('../../controllers/basketball/competitions/competition.controller');

router.post('/', createCompetition);
router.post('/multiple', createMultipleCompetitions);
router.put('/:id', updateCompetition);
router.get('/:id', getSingleCompetition);
router.get('/', getAllCompetitions);
router.get('/country/:country', getCompetitionsByCountry);
router.get('/sport/:sport', getCompetitionsBySport);

module.exports = router;
