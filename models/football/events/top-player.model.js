const mongoose = require('mongoose');
const { Schema } = mongoose;

const playerSchema = new Schema({
  id: { type: String, required: true, trim: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, trim: true, default: '' },
  competitor_id: { type: String, trim: true, default: null },
}, { _id: false });

const playerMetricSchema = new Schema({
  key: { type: String, required: true, trim: true },
  label: { type: String, trim: true, default: '' },
  value: { type: Schema.Types.Mixed, required: true },
  unit: { type: String, trim: true, default: '' },
}, { _id: false });

const rankedPlayerSchema = new Schema({
  player: { type: playerSchema, required: true },
  team_id: { type: String, default: null },
  team_name: { type: String, trim: true, default: '' },
  rank: { type: Number, min: 1, default: null },
  value: { type: Schema.Types.Mixed, default: null },
  stats: { type: [playerMetricSchema], default: [] },
  metadata: { type: Schema.Types.Mixed, default: {} },
}, { _id: false });

const playerCategorySchema = new Schema({
  category: { type: String, required: true, trim: true },
  metric: { type: String, required: true, trim: true },
  label: { type: String, trim: true, default: '' },
  unit: { type: String, trim: true, default: '' },
  direction: { type: String, enum: ['desc', 'asc'], default: 'desc' },
  players: { type: [rankedPlayerSchema], default: [] },
  metadata: { type: Schema.Types.Mixed, default: {} },
}, { _id: false });

const topPlayerSchema = new Schema({
  match_id: { type: String, required: true, trim: true, unique: true },
  competition_id: { type: Schema.Types.Mixed, default: null },
  season_id: { type: String, trim: true, default: null },
  event_date: { type: Date, default: null },
  categories: { type: [playerCategorySchema], default: [] },
  source: { type: String, trim: true, default: '' },
  metadata: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true, collection: 'topplayers' });

topPlayerSchema.index({ match_id: 1 }, { unique: true });
topPlayerSchema.index({ 'categories.category': 1, 'categories.metric': 1 });
topPlayerSchema.index({ 'categories.players.player.id': 1 });
topPlayerSchema.index({ event_date: -1 });

module.exports = mongoose.models.TopPlayer
  || mongoose.model('TopPlayer', topPlayerSchema, 'topplayers');
