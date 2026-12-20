const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const playerSchema = new Schema({
  player_id: {
    type: String,
    required: true,
  },
  player_name: {
    type: String,
    required: true,
    trim: true,
  },
  player_country: {
    type: String,
    required: true,
    trim: true,
  },
  position: {
    type: String,
    required: true,
  },
  shirt_number: {
    type: Number,
  },
  is_captain: {
    type: Boolean,
    default: false,
  },
  is_substitute: {
    type: Boolean,
    default: false,
  },
  rating: {
    type: Number,
  },
});

const teamLineupSchema = new Schema({
  team_id: {
    type: Number,
    required: true,
  },
  team_name: {
    type: String,
    required: true,
    trim: true,
  },
  formation: {
    type: String,
  },
  coach: {
    coach_id: {
      type: Number,
    },
    coach_name: {
      type: String,
      trim: true,
    },
  },
  startingXI: [playerSchema],
  substitutes: [playerSchema],
});

const matchLineupSchema = new Schema(
  {
    match_id: {
      type: String,
      required: true,
      unique: true,
    },
    competition_id: {
      type: String,
      required: true,
    },
    season_id: {
      type: String,
      required: true,
    },
    home_team: teamLineupSchema,
    away_team: teamLineupSchema,
  },
  { timestamps: true },
);

module.exports = {
  MatchLineup: mongoose.model('MatchLineup', matchLineupSchema),
};
