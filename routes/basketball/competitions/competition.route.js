const express = require('express');
const controller = require('../../../controllers/basketball/competitions/competition.controller');
const router = express.Router();

router.post('/batch', controller.createMultipleCompetitions);
router.post('/', controller.createCompetition);
router.get('/search/advanced', controller.searchCompetitionsAdvanced);
router.get('/search', controller.searchCompetitions);
router.get('/stats', controller.getCompetitionStats);
router.get('/country/:country', controller.getCompetitionsByCountry);
router.get('/sport/:sport', controller.getCompetitionsBySport);
router.get('/', controller.getAllCompetitions);
router.get('/:id', controller.getSingleCompetition);
router.put('/:id', controller.updateCompetition);

module.exports = router;
