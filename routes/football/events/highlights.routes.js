const express = require('express');
const router = express.Router();
const highlightsController = require('../../../controllers/football/events/highlights.controller');

// Event highlights.
router.get('/event/:sport_event_id', highlightsController.getHighlightsByEventId);
router.post('/batch', highlightsController.getHighlightsByEventIds);
router.post('/', highlightsController.upsertHighlight);
router.post('/create', highlightsController.createHighlight);
router.put('/:id', highlightsController.updateHighlight);
router.delete('/:id', highlightsController.deleteHighlight);
router.get('/search', highlightsController.searchHighlights);
router.get('/recent', highlightsController.getRecentHighlights);
router.get('/team/:team', highlightsController.getHighlightsByTeam);
router.get('/locale/:locale', highlightsController.getHighlightsByLocale);
router.post('/bulk', highlightsController.bulkUpsertHighlights);

// Related video/media records remain part of the event-highlights domain.
router.get('/media', highlightsController.getAllMedia);
router.get('/media/key-highlights', highlightsController.getKeyHighlights);
router.get('/media/livestreams', highlightsController.getLivestreams);
router.get('/media/search/:term', highlightsController.searchMedia);
router.get('/media/by-competition/:competitionId', highlightsController.getMediaByCompetitionId);
router.get('/media/by-competition-name/:competitionName', highlightsController.getMediaByCompetitionName);
router.get('/media/by-match/:matchId', highlightsController.getMediaByMatchId);
router.get('/media/by-team/:teamName', highlightsController.getMediaByTeam);
router.get('/media/key-highlights/:competitionId', highlightsController.getKeyHighlightsByCompetition);
router.get('/media/livestreams/:competitionId', highlightsController.getLivestreamsByCompetition);
router.get('/media/media-id/:mediaId', highlightsController.getMediaByMediaId);
router.post('/media', highlightsController.createMedia);
router.put('/media/:id', highlightsController.updateMedia);
router.delete('/media/:id', highlightsController.deleteMedia);
router.get('/media/:id', highlightsController.getMediaById);

// Keep the generic highlight lookup last.
router.get('/:id', highlightsController.getHighlightById);

module.exports = router;
