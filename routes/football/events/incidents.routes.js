const express = require('express');
const router = express.Router();
const incidentController = require('../../../controllers/football/events/incidents.controller');

router.get('/match/:match_id', incidentController.getIncidentsByMatchId);

router.post('/batch', incidentController.getIncidentsByMatchIds);

router.post('/', incidentController.upsertIncidents);

router.post('/create', incidentController.createIncidents);

router.put('/match/:match_id', incidentController.updateIncidents);

router.delete('/match/:match_id', incidentController.deleteIncidents);

router.get('/match/:match_id/timeline', incidentController.getMatchTimeline);

router.get('/match/:match_id/goals', incidentController.getMatchGoals);

router.get('/match/:match_id/cards', incidentController.getMatchCards);

router.get(
  '/match/:match_id/substitutions',
  incidentController.getMatchSubstitutions,
);

router.get('/player/:player_id', incidentController.getPlayerIncidents);

router.get('/match/:match_id/type', incidentController.getIncidentsByType);

router.get('/match/:match_id/summary', incidentController.getMatchSummary);

router.post('/bulk', incidentController.bulkUpsertIncidents);

module.exports = router;
