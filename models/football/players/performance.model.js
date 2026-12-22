const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const playerStatsSchema = new Schema({
  player_id: {
    type: Number,
    required: true,
    unique: true,
  },
  player_name: {
    type: String,
    required: true,
    trim: true,
  },
  team_id: {
    type: Number,
    required: true,
  },
  team_name: {
    type: String,
    required: true,
    trim: true,
  },
  competition_id: {
    type: Number,
    required: true,
  },
  competition_name: {
    type: String,
    required: true,
    trim: true,
  },
  season: {
    type: String,
    required: true,
    trim: true,
  },
  matches_played: {
    type: Number,
    required: true,
    default: 0,
  },
  goals: {
    type: Number,
    required: true,
    default: 0,
  },
  assists: {
    type: Number,
    required: true,
    default: 0,
  },
  clean_sheets: {
    type: Number,
    required: true,
    default: 0,
  },
  yellow_cards: {
    type: Number,
    required: true,
    default: 0,
  },
  red_cards: {
    type: Number,
    required: true,
    default: 0,
  },
  minutes_played: {
    type: Number,
    required: true,
    default: 0,
  },
  position: {
    type: String,
    required: true,
    trim: true,
  },
  nationality: {
    type: String,
    required: true,
    trim: true,
  },
  player_image: {
    type: String,
    trim: true,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
});

const PlayerStats = mongoose.model('PlayerStats', playerStatsSchema);

module.exports = PlayerStats;
