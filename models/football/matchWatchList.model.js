const mongoose = require('mongoose');

const matchWatchListSchema = new mongoose.Schema(
  {
    match_id: {
      type: String,
      required: true,
      unique: true,
    },
    startTimestamp: {
      type: Number,
      required: true,
    },
    status_type: {
      type: String,
      default: 'not_started',
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = {
  MatchWatchList: mongoose.model('MatchWatchList', matchWatchListSchema),
};
