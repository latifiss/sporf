const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  shortname: { type: String, required: true }
}, { _id: false });

const standingRowSchema = new mongoose.Schema({
  team: { type: teamSchema, required: true },
  stage_id: { type: String, required: true },
  position: { type: Number, required: true, min: 1 },
  matches: { type: Number, required: true, min: 0 },
  wins: { type: Number, required: true, min: 0 },
  losses: { type: Number, required: true, min: 0 },
  streak: { type: Number, required: true }
}, { _id: false });

const standingsGroupSchema = new mongoose.Schema({
  kind: { type: String, enum: ['league', 'conference', 'division', 'group', 'cup', 'tournament', 'other'], default: 'other' },
  id: { type: String, required: true },
  name: { type: String, required: true },
  rows: { type: [standingRowSchema], default: [] }
}, { _id: false });

const stageSchema = new mongoose.Schema({
  kind: { type: String, enum: ['regular-season', 'group', 'playoffs', 'knockout', 'final', 'other'], default: 'other' },
  id: { type: String, required: true },
  name: { type: String, default: null }
}, { _id: false });

const standingSchema = new mongoose.Schema({
  code: { type: Number, required: true },
  data: {
    stages: { type: [stageSchema], default: [] },
    standings: { type: [standingsGroupSchema], default: [] }
  },
  message: { type: String, default: '' },
  lastUpdated: { type: Date, default: Date.now },
  competition_format: { type: String, enum: ['league', 'cup', 'tournament', 'other'], default: 'league' },
  season: { type: String, default: '2023-2024' },
  league: { type: String, default: 'NBA' }
}, { timestamps: true, collection: 'standings' });

standingSchema.index({ 'data.standings.id': 1 });
standingSchema.index({ 'data.standings.rows.team.id': 1 });
standingSchema.index({ 'data.stages.id': 1 });
standingSchema.index({ lastUpdated: -1 });
standingSchema.index({ season: 1, league: 1 });

module.exports = mongoose.models.BasketballStanding ||
  mongoose.model('BasketballStanding', standingSchema);
