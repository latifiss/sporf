const mongoose = require('mongoose');

const playerLeaderSchema = new mongoose.Schema({
  player_id: { type: String, required: true },
  player: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
  name: { type: String, trim: true },
  value: { type: Number, required: true },
  rank: { type: Number, min: 1 },
}, { _id: false });

const statisticsSchema = new mongoose.Schema({
  team_id: { type: Number, required: true, unique: true, index: true, ref: 'Team' },
  season_id: { type: String, trim: true, index: true },
  competition_id: { type: String, trim: true, index: true },
  matches: { type: Number, min: 0, default: 0 },
  played: { type: Number, min: 0, default: 0 },
  wins: { type: Number, min: 0, default: 0 },
  draws: { type: Number, min: 0, default: 0 },
  losses: { type: Number, min: 0, default: 0 },
  goals: { type: Number, min: 0, default: 0 },
  goals_against: { type: Number, min: 0, default: 0 },
  goal_difference: Number,
  clean_sheets: { type: Number, min: 0, default: 0 },
  points: { type: Number, min: 0, default: 0 },
  points_per_match: Number,
  possession: Number,
  shots: Number,
  shots_on_target: Number,
  xg: Number,
  assists: Number,
  passes: Number,
  pass_accuracy: Number,
  tackles: Number,
  interceptions: Number,
  clearances: Number,
  fouls: Number,
  yellow_cards: Number,
  red_cards: Number,
  corners: Number,
  player_leaders: {
    goals: [playerLeaderSchema],
    assists: [playerLeaderSchema],
    ratings: [playerLeaderSchema],
    appearances: [playerLeaderSchema],
  },
  source_updated_at: Date,
}, { timestamps: true });

statisticsSchema.index({ goals: -1 });
statisticsSchema.index({ points: -1, goal_difference: -1 });
statisticsSchema.index({ 'player_leaders.goals.value': -1 });
statisticsSchema.index({ 'player_leaders.assists.value': -1 });
statisticsSchema.index({ 'player_leaders.ratings.value': -1 });

module.exports = mongoose.models.TeamStatistics || mongoose.model('TeamStatistics', statisticsSchema);
