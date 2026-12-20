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

const TVBroadcast = mongoose.model('TVBroadcast', tvBroadcastSchema);

module.exports = TVBroadcast;
