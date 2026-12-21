const express = require('express');
const router = express.Router();
const graphController = require('../../../controllers/football/events/graph.controller');

router.get('/match/:match_id', graphController.getGraphByMatchId);

router.post('/batch', graphController.getGraphsByMatchIds);

router.post('/', graphController.upsertGraph);

router.post('/create', graphController.createGraph);

router.put('/match/:match_id', graphController.updateGraph);

router.delete('/match/:match_id', graphController.deleteGraph);

router.get('/match/:match_id/stats', graphController.getGraphStats);

router.get('/match/:match_id/range', graphController.getGraphByMinuteRange);

router.post('/bulk', graphController.bulkUpsertGraphs);

module.exports = router;
