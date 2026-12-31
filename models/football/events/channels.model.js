const TVBroadcast = (() => {
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const tvBroadcastSchema = new Schema({
  sport_event_id: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  broadcast_by_country: {
    type: Map,
    of: [String],
    required: true,
  },
  countries_list: [
    {
      code: String,
      name: String,
      channels: [String],
    },
  ],
});

return mongoose.models.TVBroadcast || mongoose.model('TVBroadcast', tvBroadcastSchema);

})();

const { Channel, EventChannel } = (() => {
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const channelSchema = new Schema({
  channel_id: {
    type: Number,
    required: true,
    unique: true,
  },
  channel_name: {
    type: String,
    required: true,
    trim: true,
  },
  channel_url: {
    type: String,
    required: true,
    trim: true,
  },
  channel_image_url: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['tv', 'digital', 'other'],
    default: 'tv',
  },
  country_availability: {
    type: [String],
    default: [],
  },
});

const eventChannelSchema = new Schema({
  match_id: {
    type: String,
    required: true,
  },
  channel_id: {
    type: Number,
    required: true,
  },
  event_date: {
    type: Date,
    required: true,
  },
  start_time: {
    type: Date,
    required: true,
  },
  end_time: {
    type: Date,
    required: true,
  },
  language: {
    type: String,
    default: 'en',
  },
  is_live: {
    type: Boolean,
    default: true,
  },
});

return {
  Channel: mongoose.models.Channel || mongoose.model('Channel', channelSchema),
  EventChannel: mongoose.models.EventChannel || mongoose.model('EventChannel', eventChannelSchema),
};

})();

module.exports = { TVBroadcast, Channel, EventChannel };
