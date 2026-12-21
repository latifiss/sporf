const express = require('express');
const router = express.Router();
const highlightController = require('../../../../controllers/football/events/highlights/highlight.controller');

router.get('/:id', highlightController.getHighlightById);

router.get(
  '/event/:sport_event_id',
  highlightController.getHighlightsByEventId
);

router.post('/batch', highlightController.getHighlightsByEventIds);

router.post('/', highlightController.upsertHighlight);

router.post('/create', highlightController.createHighlight);

router.put('/:id', highlightController.updateHighlight);

router.delete('/:id', highlightController.deleteHighlight);

router.get('/search', highlightController.searchHighlights);

router.get('/recent', highlightController.getRecentHighlights);

router.get('/team/:team', highlightController.getHighlightsByTeam);

router.get('/locale/:locale', highlightController.getHighlightsByLocale);

router.post('/bulk', highlightController.bulkUpsertHighlights);

module.exports = router;
