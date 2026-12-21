const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const playerOfTheMatchSchema = new Schema({
  match_id: {
    type: String,
    required: true,
    trim: true,
  },
  label: {
    type: String,
    required: true,
    trim: true,
  },
  player: {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    id: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
  },
  goals: {
    type: Number,
    required: true,
  },
  assists: {
    type: Number,
    required: true,
  },
  value: {
    type: String,
    required: true,
    trim: true,
  },
  competitor_id: {
    type: String,
    required: true,
    trim: true,
  },
});

const PlayerOfTheMatch = mongoose.model(
  'PlayerOfTheMatch',
  playerOfTheMatchSchema
);

module.exports = PlayerOfTheMatch;
