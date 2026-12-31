const express = require('express');
const router = express.Router();
const {
  createChannel,
  createMultipleChannels,
  updateChannel,
  deleteChannel,
  getSingleChannel,
  getAllChannels,
  getChannelsByCountry,
  getChannelEventLineup,
  getChannelLineupByDate,
  getChannelsByMatchEvent,
  addChannelToMatchEvent,
  addMultipleChannelsToMatchEvent,
  removeChannelFromMatchEvent,
  updateEventChannel,
  searchChannels,
  getLiveEventsByChannel,
  getUpcomingEventsByChannel,
} = require('../../../controllers/football/events/channel.controller');

router.post('/channels', createChannel);
router.post('/channels/multiple', createMultipleChannels);
router.put('/channels/:id', updateChannel);
router.delete('/channels/:id', deleteChannel);
router.get('/channels/:id', getSingleChannel);
router.get('/channels', getAllChannels);
router.get('/channels/country/:country', getChannelsByCountry);
router.get('/channels/search/:query', searchChannels);
router.get('/channels/:channelId/events', getChannelEventLineup);
router.get('/channels/:channelId/events/date/:date', getChannelLineupByDate);
router.get('/channels/:channelId/events/live', getLiveEventsByChannel);
router.get('/channels/:channelId/events/upcoming', getUpcomingEventsByChannel);
router.get('/matches/:matchId/channels', getChannelsByMatchEvent);
router.post('/matches/channels', addChannelToMatchEvent);
router.post('/matches/channels/multiple', addMultipleChannelsToMatchEvent);
router.put('/events/:id', updateEventChannel);
router.delete('/events/:id', removeChannelFromMatchEvent);

module.exports = router;
