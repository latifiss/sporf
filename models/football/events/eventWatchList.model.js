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
    start_live_at: {
      type: Number,
      default: null,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

matchWatchListSchema.index({ active: 1, startTimestamp: 1 });

module.exports = {
  MatchWatchList: mongoose.model('MatchWatchList', matchWatchListSchema),
};
