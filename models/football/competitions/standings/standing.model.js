const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const footballStandingSchema = new Schema({
  competition_name: {
    type: String,
    required: true,
    trim: true,
  },
  competition_id: {
    type: Number,
    required: true,
    unique: true,
  },
  slug: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['total', 'home', 'away'],
  },
  competition_format: {
    type: String,
    enum: ['league', 'cup', 'tournament', 'other'],
    default: 'league',
  },
  phase_type: {
    type: String,
    enum: ['league', 'group', 'conference', 'division', 'round', 'knockout', 'playoff', 'final', 'other'],
    default: 'league',
  },
  stage_name: { type: String, default: null, trim: true },
  group_name: { type: String, default: null, trim: true },
  season: {
    type: String,
    required: true,
  },
  season_id: {
    type: String,
    unique: true,
  },
  descriptions: [
    {
      type: String,
    },
  ],
  note: {
    type: String,
  },
  rows: [
    {
      team_name: {
        type: String,
        required: true,
        trim: true,
      },
      team_id: {
        type: Number,
        required: true,
        unique: true,
      },
      position: {
        type: Number,
        required: true,
      },
      matches: {
        type: Number,
        required: true,
      },
      wins: {
        type: Number,
        required: true,
      },
      scores_for: {
        type: Number,
        required: true,
      },
      scores_against: {
        type: Number,
        required: true,
      },
      losses: {
        type: Number,
        required: true,
      },
      draws: {
        type: Number,
        required: true,
      },
      points: {
        type: Number,
        required: true,
      },
    },
  ],
});

module.exports = {
  FootballStanding: mongoose.model('FootballStanding', footballStandingSchema),
};
