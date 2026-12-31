const express = require('express');
const controller = require('../../../controllers/football/competitions/competition.controller');
const router = express.Router();

router.post('/', controller.createCompetition);
router.get('/', controller.getAllCompetitions);
router.get('/country/:country', controller.getCompetitionsByCountry);
router.get('/sport/:sport', controller.getCompetitionsBySport);
router.get('/search/:query', controller.searchCompetition);
router.get('/:id', controller.getSingleCompetition);
router.put('/:id', controller.updateCompetition);

module.exports = router;
