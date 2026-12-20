const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const statValueSchema = new Schema(
  {
    home_team_value: {
      type: Number,
      default: 0,
    },
    away_team_value: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const matchStatsSchema = new Schema(
  {
    match_id: {
      type: String,
      required: true,
      unique: true,
    },
    possession: statValueSchema,
    total_shots: statValueSchema,
    shots_on_target: statValueSchema,
    shots_off_target: statValueSchema,
    passes: statValueSchema,
    fouls: statValueSchema,
    yellow_cards: statValueSchema,
    red_cards: statValueSchema,
    offsides: statValueSchema,
    corners: statValueSchema,
  },
  { timestamps: true }
);

module.exports = {
  matchStats: mongoose.model('matchStats', matchStatsSchema),
};
