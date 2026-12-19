const mongoose = require('mongoose');

const statisticsItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    homeValue: {
      type: Number,
      required: true,
    },
    awayValue: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const statisticsGroupSchema = new mongoose.Schema(
  {
    groupName: {
      type: String,
      required: true,
    },
    statisticsItems: {
      type: [statisticsItemSchema],
      default: [],
    },
  },
  { _id: false }
);

const periodStatisticsSchema = new mongoose.Schema(
  {
    period: {
      type: String,
      required: true,
    },
    groups: {
      type: [statisticsGroupSchema],
      default: [],
    },
  },
  { _id: false }
);

const statisticsDataSchema = new mongoose.Schema(
  {
    statistics: {
      type: [periodStatisticsSchema],
      default: [],
    },
  },
  { _id: false }
);

const basketballStatisticsSchema = new mongoose.Schema({
  code: {
    type: Number,
    required: true,
  },
  data: {
    type: statisticsDataSchema,
    required: true,
  },
  message: {
    type: String,
    default: '',
  },
  matchId: {
    type: String,
    required: true,
  },
  homeTeamId: {
    type: String,
    required: true,
  },
  awayTeamId: {
    type: String,
    required: true,
  },
  competitionId: {
    type: String,
  },
  season: {
    type: String,
    default: '2023-2024',
  },
  league: {
    type: String,
    default: 'NBA',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

basketballStatisticsSchema.index({ matchId: 1 });
basketballStatisticsSchema.index({ homeTeamId: 1 });
basketballStatisticsSchema.index({ awayTeamId: 1 });
basketballStatisticsSchema.index({ competitionId: 1 });
basketballStatisticsSchema.index({ season: 1, league: 1 });
basketballStatisticsSchema.index({ 'data.statistics.period': 1 });

const BasketballStatistics = mongoose.model(
  'BasketballStatistics',
  basketballStatisticsSchema
);

module.exports = BasketballStatistics;
