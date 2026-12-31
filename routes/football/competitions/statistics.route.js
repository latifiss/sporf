const express = require('express');
const controller = require('../../../controllers/football/competitions/statistics.controller');
const router = express.Router();

router.post('/', controller.createOrUpdateStatistics);
router.post('/batch', controller.batchUpsertStatistics);
router.get('/', controller.getStatistics);
router.get('/competition/:competitionId', controller.getCompetitionStatistics);
router.get('/competition/:competitionId/season/:season', controller.getCompetitionStatistics);
router.get('/competition/:competitionId/season/:season/:scope/:category/:metric', controller.getRanking);
router.delete('/:id', controller.deleteStatistics);

module.exports = router;
