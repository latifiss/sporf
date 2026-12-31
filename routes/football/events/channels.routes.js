const express = require('express');
const router = express.Router();
const channelsController = require('../../../controllers/football/events/channels.controller');

// Event broadcast availability.
router.get('/event/:sport_event_id', channelsController.getTVBroadcastByEventId);
router.post('/batch', channelsController.getTVBroadcastsByEventIds);
router.post('/', channelsController.upsertTVBroadcast);
router.post('/create', channelsController.createTVBroadcast);
router.put('/event/:sport_event_id', channelsController.updateTVBroadcast);
router.delete('/event/:sport_event_id', channelsController.deleteTVBroadcast);
router.get('/country/:countryCode', channelsController.getBroadcastsByCountry);
router.get('/channel/:channelName', channelsController.getBroadcastsByChannel);
router.get('/today', channelsController.getTodayBroadcasts);
router.get('/event/:sport_event_id/countries', channelsController.getBroadcastCountries);
router.get('/matches/availability', channelsController.getMatchesByBroadcastAvailability);
router.get('/stats', channelsController.getBroadcastStats);
router.get('/search', channelsController.searchBroadcasts);
router.post('/bulk', channelsController.bulkUpsertTVBroadcasts);

// Channel directory and per-channel event schedules.
router.post('/directory', channelsController.createChannel);
router.post('/directory/multiple', channelsController.createMultipleChannels);
router.put('/directory/:id', channelsController.updateChannel);
router.delete('/directory/:id', channelsController.deleteChannel);
router.get('/directory/:id', channelsController.getSingleChannel);
router.get('/directory', channelsController.getAllChannels);
router.get('/directory/country/:country', channelsController.getChannelsByCountry);
router.get('/directory/search/:query', channelsController.searchChannels);
router.get('/directory/:channelId/events', channelsController.getChannelEventLineup);
router.get('/directory/:channelId/events/date/:date', channelsController.getChannelLineupByDate);
router.get('/directory/:channelId/events/live', channelsController.getLiveEventsByChannel);
router.get('/directory/:channelId/events/upcoming', channelsController.getUpcomingEventsByChannel);
router.get('/matches/:matchId/channels', channelsController.getChannelsByMatchEvent);
router.post('/matches/channels', channelsController.addChannelToMatchEvent);
router.post('/matches/channels/multiple', channelsController.addMultipleChannelsToMatchEvent);
router.put('/events/:id', channelsController.updateEventChannel);
router.delete('/events/:id', channelsController.removeChannelFromMatchEvent);

module.exports = router;
