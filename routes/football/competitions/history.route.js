const express = require('express');
const controller = require('../../../controllers/football/competitions/history.controller');
const router = express.Router();

router.post('/', controller.createOrUpdateHistory);
router.get('/', controller.getHistory);
router.get('/competition/:competitionId', controller.getCompetitionHistory);
router.get('/competition/:competitionId/year/:year', controller.getHistoryByYear);
router.get('/competition/:competitionId/season/:season', controller.getHistoryBySeason);
router.delete('/:id', controller.deleteHistory);

module.exports = router;
