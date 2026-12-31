const mongoose = require('mongoose');

const rankingEntrySchema = new mongoose.Schema({
  rank: { type: Number, min: 1 },
  player_id: { type: mongoose.Schema.Types.Mixed, default: null },
  player_name: { type: String, default: null },
  player_slug: { type: String, default: null },
  team_id: { type: mongoose.Schema.Types.Mixed, default: null },
  team_name: { type: String, default: null },
  team_slug: { type: String, default: null },
  value: { type: mongoose.Schema.Types.Mixed, default: null },
  appearances: { type: Number, default: null },
  played_enough: { type: Boolean, default: null },
  statistics: { type: mongoose.Schema.Types.Mixed, default: {} },
  source: { type: String, default: null },
}, { _id: false });

const teamStatisticsSchema = new mongoose.Schema({
  team_id: { type: mongoose.Schema.Types.Mixed, default: null },
  team_name: { type: String, required: true },
  statistics: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { _id: false });

const competitionStatisticsSchema = new mongoose.Schema({
  competition_id: { type: Number, required: true, index: true },
  competition_name: { type: String, required: true },
  season: { type: String, required: true },
  season_id: { type: String, default: null },
  category: { type: String, required: true, trim: true },
  scope: { type: String, enum: ['player', 'team'], required: true },
  metric: { type: String, required: true, trim: true },
  metric_label: { type: String, default: null },
  unit: { type: String, default: null },
  direction: { type: String, enum: ['desc', 'asc'], default: 'desc' },
  rankings: { type: [rankingEntrySchema], default: [] },
  teams: { type: [teamStatisticsSchema], default: [] },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  source: { type: String, default: null },
  source_updated_at: { type: Date, default: null },
}, { timestamps: true });

competitionStatisticsSchema.index({ competition_id: 1, season: 1, scope: 1, category: 1, metric: 1 }, { unique: true });
competitionStatisticsSchema.index({ competition_id: 1, season_id: 1, scope: 1 });

module.exports = mongoose.models.CompetitionStatistics || mongoose.model('CompetitionStatistics', competitionStatisticsSchema);
