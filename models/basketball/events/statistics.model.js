const mongoose = require('mongoose');

const statisticsItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  homeValue: { type: Number, required: true },
  awayValue: { type: Number, required: true }
}, { _id: false });
const statisticsGroupSchema = new mongoose.Schema({
  groupName: { type: String, required: true, trim: true },
  statisticsItems: { type: [statisticsItemSchema], default: [] }
}, { _id: false });
const periodStatisticsSchema = new mongoose.Schema({
  period: { type: String, required: true, trim: true },
  groups: { type: [statisticsGroupSchema], default: [] }
}, { _id: false });
const statisticsDataSchema = new mongoose.Schema({
  statistics: { type: [periodStatisticsSchema], default: [] }
}, { _id: false });

const basketballStatisticsSchema = new mongoose.Schema({
  code: { type: Number, required: true },
  data: { type: statisticsDataSchema, required: true },
  message: { type: String, default: '' },
  matchId: { type: String, required: true, trim: true },
  homeTeamId: { type: String, required: true, trim: true },
  awayTeamId: { type: String, required: true, trim: true },
  competitionId: { type: String, default: null, trim: true },
  season: { type: String, default: '2023-2024', trim: true },
  league: { type: String, default: 'NBA', trim: true }
}, { timestamps: true });

basketballStatisticsSchema.index({ matchId: 1 });
basketballStatisticsSchema.index({ homeTeamId: 1, createdAt: -1 });
basketballStatisticsSchema.index({ awayTeamId: 1, createdAt: -1 });
basketballStatisticsSchema.index({ competitionId: 1, createdAt: -1 });
basketballStatisticsSchema.index({ season: 1, league: 1 });
basketballStatisticsSchema.index({ 'data.statistics.period': 1 });

module.exports = mongoose.models.BasketballStatistics ||
  mongoose.model('BasketballStatistics', basketballStatisticsSchema);
