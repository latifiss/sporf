const mongoose = require('mongoose');

const competitionHistorySchema = new mongoose.Schema({
  competition_id: { type: Number, required: true, index: true },
  competition_name: { type: String, required: true, trim: true },
  season: { type: String, required: true, trim: true },
  season_id: { type: String, default: null },
  year: { type: Number, required: true, min: 1800, max: 3000, index: true },
  winner: {
    team_id: { type: mongoose.Schema.Types.Mixed, default: null },
    team_name: { type: String, required: true, trim: true },
    team_slug: { type: String, default: null },
  },
  runner_up: {
    team_id: { type: mongoose.Schema.Types.Mixed, default: null },
    team_name: { type: String, required: true, trim: true },
    team_slug: { type: String, default: null },
  },
  third_place: {
    team_id: { type: mongoose.Schema.Types.Mixed, default: null },
    team_name: { type: String, default: null },
    team_slug: { type: String, default: null },
  },
  final_score: { type: String, default: null },
  final_date: { type: Date, default: null },
  venue: { type: String, default: null },
  notes: { type: String, default: null },
  source: { type: String, default: null },
}, { timestamps: true });

competitionHistorySchema.index({ competition_id: 1, season: 1 }, { unique: true });
competitionHistorySchema.index({ competition_id: 1, year: -1 });

module.exports = mongoose.models.CompetitionHistory || mongoose.model('CompetitionHistory', competitionHistorySchema);
