const mongoose = require('mongoose');

const standingRowSchema = new mongoose.Schema({
  team_id: { type: mongoose.Schema.Types.Mixed, default: null },
  team_name: { type: String, required: true, trim: true },
  short_name: { type: String, default: null, trim: true },
  team_slug: { type: String, default: null, trim: true },
  position: { type: Number, required: true, min: 1 },
  played: { type: Number, default: 0, min: 0 },
  matches: { type: Number, default: 0, min: 0 },
  wins: { type: Number, default: 0, min: 0 },
  draws: { type: Number, default: 0, min: 0 },
  losses: { type: Number, default: 0, min: 0 },
  scores_for: { type: Number, default: 0 },
  scores_against: { type: Number, default: 0 },
  goal_difference: { type: Number, default: null },
  points: { type: Number, default: 0 },
  played_for: { type: Number, default: null },
  played_against: { type: Number, default: null },
  wins_for: { type: Number, default: null },
  wins_against: { type: Number, default: null },
  form: { type: [String], default: [] },
  promotion: { type: String, default: null },
  status: { type: String, default: null },
  extra: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { _id: false });

const footballStandingSchema = new mongoose.Schema({
  competition_name: { type: String, required: true, trim: true },
  competition_id: { type: Number, required: true, index: true },
  slug: { type: String, required: true, trim: true },
  type: { type: String, enum: ['total', 'home', 'away', 'overall', 'other'], default: 'total' },
  competition_format: { type: String, enum: ['league', 'cup', 'tournament', 'international', 'other'], default: 'league' },
  phase_type: { type: String, enum: ['league', 'group', 'conference', 'division', 'round', 'knockout', 'playoff', 'final', 'classification', 'other'], default: 'league' },
  stage_name: { type: String, default: null, trim: true },
  stage_id: { type: String, default: null, trim: true },
  group_name: { type: String, default: null, trim: true },
  group_id: { type: String, default: null, trim: true },
  round: { type: String, default: null, trim: true },
  season: { type: String, required: true, trim: true },
  season_id: { type: String, default: null, index: true },
  table_name: { type: String, default: null, trim: true },
  table_order: { type: Number, default: 1 },
  points_system: { type: mongoose.Schema.Types.Mixed, default: { win: 3, draw: 1, loss: 0 } },
  tie_breakers: { type: [String], default: [] },
  descriptions: { type: [String], default: [] },
  note: { type: String, default: null },
  rows: { type: [standingRowSchema], default: [] },
  source: { type: String, default: null },
  source_updated_at: { type: Date, default: null },
}, { timestamps: true });

footballStandingSchema.index({ competition_id: 1, season: 1, phase_type: 1, group_id: 1, type: 1, table_order: 1 });
footballStandingSchema.index({ competition_id: 1, season_id: 1 });

module.exports = mongoose.models.FootballStanding || mongoose.model('FootballStanding', footballStandingSchema);
