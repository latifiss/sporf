const express = require('express');
const router = express.Router();
const tvBroadcastController = require('../../../../controllers/football/events/tv/tv.controller');

router.get(
  '/event/:sport_event_id',
  tvBroadcastController.getTVBroadcastByEventId
);

router.post('/batch', tvBroadcastController.getTVBroadcastsByEventIds);

router.post('/', tvBroadcastController.upsertTVBroadcast);

router.post('/create', tvBroadcastController.createTVBroadcast);

router.put('/event/:sport_event_id', tvBroadcastController.updateTVBroadcast);

router.delete(
  '/event/:sport_event_id',
  tvBroadcastController.deleteTVBroadcast
);

router.get(
  '/country/:countryCode',
  tvBroadcastController.getBroadcastsByCountry
);

router.get(
  '/channel/:channelName',
  tvBroadcastController.getBroadcastsByChannel
);

router.get('/today', tvBroadcastController.getTodayBroadcasts);

router.get(
  '/event/:sport_event_id/countries',
  tvBroadcastController.getBroadcastCountries
);

router.get(
  '/matches/availability',
  tvBroadcastController.getMatchesByBroadcastAvailability
);

router.get('/stats', tvBroadcastController.getBroadcastStats);

router.get('/search', tvBroadcastController.searchBroadcasts);

router.post('/bulk', tvBroadcastController.bulkUpsertTVBroadcasts);

module.exports = router;
