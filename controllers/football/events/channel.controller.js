const {
  Channel,
  EventChannel,
} = require('../../../models/football/events/channel.model');

const createChannel = async (req, res) => {
  try {
    const channel = new Channel(req.body);
    await channel.save();
    res.status(201).json(channel);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const createMultipleChannels = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res
        .status(400)
        .json({ error: 'Request body must be an array of channels' });
    }
    const channels = await Channel.insertMany(req.body, { ordered: false });
    res.status(201).json(channels);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const channel = await Channel.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    res.json(channel);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const channel = await Channel.findByIdAndDelete(id);
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    await EventChannel.deleteMany({ channel_id: channel.channel_id });
    res.json({ message: 'Channel and associated events deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getSingleChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const channel = await Channel.findById(id);
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    res.json(channel);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllChannels = async (req, res) => {
  try {
    const channels = await Channel.find({});
    res.json(channels);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getChannelsByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const channels = await Channel.find({
      country_availability: country,
    });
    res.json(channels);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getChannelEventLineup = async (req, res) => {
  try {
    const { channelId } = req.params;
    const events = await EventChannel.find({ channel_id: parseInt(channelId) })
      .sort({ start_time: 1 })
      .populate('match_id', 'home_team_name away_team_name competition_name');
    res.json(events);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getChannelLineupByDate = async (req, res) => {
  try {
    const { channelId, date } = req.params;
    const startDate = new Date(`${date}T00:00:00.000Z`);
    const endDate = new Date(`${date}T23:59:59.999Z`);

    const events = await EventChannel.find({
      channel_id: parseInt(channelId),
      start_time: {
        $gte: startDate,
        $lte: endDate,
      },
    })
      .sort({ start_time: 1 })
      .populate(
        'match_id',
        'home_team_name away_team_name competition_name startTimestamp'
      );

    res.json(events);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getChannelsByMatchEvent = async (req, res) => {
  try {
    const { matchId } = req.params;
    const eventChannels = await EventChannel.find({
      match_id: matchId,
    }).populate('channel_id', 'channel_name channel_image_url type');
    res.json(eventChannels);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const addChannelToMatchEvent = async (req, res) => {
  try {
    const eventChannel = new EventChannel(req.body);
    await eventChannel.save();

    const populatedEvent = await EventChannel.findById(eventChannel._id)
      .populate('channel_id', 'channel_name channel_image_url type')
      .populate('match_id', 'home_team_name away_team_name competition_name');

    res.status(201).json(populatedEvent);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const addMultipleChannelsToMatchEvent = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res
        .status(400)
        .json({ error: 'Request body must be an array of channel events' });
    }

    const events = await EventChannel.insertMany(req.body, { ordered: false });

    const populatedEvents = await EventChannel.find({
      _id: { $in: events.map((e) => e._id) },
    })
      .populate('channel_id', 'channel_name channel_image_url type')
      .populate('match_id', 'home_team_name away_team_name competition_name');

    res.status(201).json(populatedEvents);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const removeChannelFromMatchEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const eventChannel = await EventChannel.findByIdAndDelete(id);
    if (!eventChannel) {
      return res.status(404).json({ error: 'Event channel not found' });
    }
    res.json({ message: 'Channel removed from match event successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateEventChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const eventChannel = await EventChannel.findByIdAndUpdate(id, req.body, {
      new: true,
    })
      .populate('channel_id', 'channel_name channel_image_url type')
      .populate('match_id', 'home_team_name away_team_name competition_name');

    if (!eventChannel) {
      return res.status(404).json({ error: 'Event channel not found' });
    }
    res.json(eventChannel);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const searchChannels = async (req, res) => {
  try {
    const { query } = req.params;
    const channels = await Channel.find({
      $or: [
        { channel_name: { $regex: query, $options: 'i' } },
        { type: { $regex: query, $options: 'i' } },
      ],
    }).limit(20);
    res.json(channels);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getLiveEventsByChannel = async (req, res) => {
  try {
    const { channelId } = req.params;
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

    const liveEvents = await EventChannel.find({
      channel_id: parseInt(channelId),
      start_time: { $lte: oneHourLater },
      end_time: { $gte: oneHourAgo },
      is_live: true,
    })
      .populate(
        'match_id',
        'home_team_name away_team_name competition_name homeScore_current awayScore_current status_type'
      )
      .sort({ start_time: 1 });

    res.json(liveEvents);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getUpcomingEventsByChannel = async (req, res) => {
  try {
    const { channelId } = req.params;
    const { limit = 10 } = req.query;
    const now = new Date();

    const upcomingEvents = await EventChannel.find({
      channel_id: parseInt(channelId),
      start_time: { $gt: now },
    })
      .populate(
        'match_id',
        'home_team_name away_team_name competition_name startTimestamp'
      )
      .sort({ start_time: 1 })
      .limit(parseInt(limit));

    res.json(upcomingEvents);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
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
};
