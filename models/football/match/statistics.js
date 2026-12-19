const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const statisticsItemSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  home: {
    type: String,
    required: true,
    trim: true,
  },
  away: {
    type: String,
    required: true,
    trim: true,
  },
  compareCode: {
    type: Number,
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
  fields: {
    type: String,
    required: true,
    trim: true,
  },
});

const groupSchema = new Schema({
  groupName: {
    type: String,
    required: true,
    trim: true,
  },
  statisticsItems: {
    type: [statisticsItemSchema],
    required: true,
  },
});

const periodStatisticsSchema = new Schema({
  period: {
    type: String,
    required: true,
    trim: true,
    enum: ['ALL', '1ST', '2ND'],
  },
  groups: {
    type: [groupSchema],
    required: true,
  },
});

const matchStatisticsSchema = new Schema({
  match_id: {
    type: String,
    required: true,
    trim: true,
  },
  statistics: {
    type: [periodStatisticsSchema],
    required: true,
  },
});

const MatchStatistics = mongoose.model(
  'MatchStatistics',
  matchStatisticsSchema
);

module.exports = MatchStatistics;
