const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const competitionSchema = new Schema({
  id: String,
  year: String,
  games_played: String,
  minutes_played: String,
  reserved: String,
  yellow_cards: String,
  red_cards: String,
  assists: String,
  lineups: String,
  pen_save: String,
  goals: String,
  age: String,
  goals_against: String,
  elo_rating: String,
  market_value: Number,
  points: Number,
  name: String,
});

const careerSeasonSchema = new Schema({
  id: String,
  year: String,
  season: String,
  role: String,
  team_name: String,
  team_alias: String,
  goals_against: String,
  games_played: String,
  minutes_played: String,
  reserved: String,
  yellow_cards: String,
  red_cards: String,
  pen_save: String,
  assists: String,
  lineups: String,
  goals: String,
  age: String,
  elo_rating: String,
  market_value: Number,
  points: Number,
  competitions: [competitionSchema],
  national: Boolean,
});

const careerSchema = new Schema(
  {
    player_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    data: [careerSeasonSchema],
    from_provider: Number,
    code: Number,
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

careerSchema.index({ 'data.year': 1, 'data.season': 1 });
careerSchema.index({ 'data.team_name': 1 });

const Career = mongoose.model('Career', careerSchema);

module.exports = Career;
