const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  player_id: { type: String, required: true, trim: true, index: true },
  player_name: { type: String, trim: true },
  scope: { type: String, enum: ['club', 'national'], default: 'club', required: true, index: true },
  team_id: { type: String, trim: true, index: true },
  team_name: { type: String, trim: true },
  national_team_id: { type: String, trim: true, index: true },
  national_team_name: { type: String, trim: true },
  competition_id: { type: String, trim: true, index: true },
  competition_name: { type: String, trim: true },
  season_id: { type: String, trim: true, index: true },
  season: { type: String, trim: true, index: true },
  position: { type: String, trim: true },
  appearances: { type: Number, min: 0, default: 0 },
  matches_played: { type: Number, min: 0, default: 0 },
  starts: { type: Number, min: 0, default: 0 },
  substitute_appearances: { type: Number, min: 0, default: 0 },
  minutes_played: { type: Number, min: 0, default: 0 },
  goals: { type: Number, min: 0, default: 0 },
  assists: { type: Number, min: 0, default: 0 },
  rating: { type: Number, min: 0 },
  average_rating: { type: Number, min: 0 },
  clean_sheets: { type: Number, min: 0, default: 0 },
  goals_conceded: { type: Number, min: 0, default: 0 },
  shots: { type: Number, min: 0, default: 0 },
  shots_on_target: { type: Number, min: 0, default: 0 },
  big_chances_created: { type: Number, min: 0, default: 0 },
  chances_created: { type: Number, min: 0, default: 0 },
  key_passes: { type: Number, min: 0, default: 0 },
  passes: { type: Number, min: 0, default: 0 },
  pass_accuracy: { type: Number, min: 0 },
  tackles: { type: Number, min: 0, default: 0 },
  interceptions: { type: Number, min: 0, default: 0 },
  clearances: { type: Number, min: 0, default: 0 },
  blocks: { type: Number, min: 0, default: 0 },
  duels_won: { type: Number, min: 0, default: 0 },
  yellow_cards: { type: Number, min: 0, default: 0 },
  red_cards: { type: Number, min: 0, default: 0 },
  penalties_scored: { type: Number, min: 0, default: 0 },
  penalties_missed: { type: Number, min: 0, default: 0 },
  own_goals: { type: Number, min: 0, default: 0 },
  source: { type: String, trim: true },
  source_updated_at: Date,
}, { timestamps: true, strict: true });

performanceSchema.index(
  { player_id: 1, scope: 1, competition_id: 1, season_id: 1, season: 1 },
  { unique: true, partialFilterExpression: { competition_id: { $type: 'string' } } }
);
performanceSchema.index({ scope: 1, competition_id: 1, season: 1, goals: -1 });
performanceSchema.index({ scope: 1, team_id: 1, season: 1 });
performanceSchema.index({ player_id: 1, scope: 1, season: 1 });

module.exports = mongoose.models.PlayerPerformance || mongoose.model('PlayerPerformance', performanceSchema);
