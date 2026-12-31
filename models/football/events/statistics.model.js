const mongoose = require('mongoose');
const Schema = mongoose.Schema;


const teamStatisticsSchema = new Schema({
  team_id: { type: Schema.Types.Mixed, default: null },
  team_name: { type: String, default: '' },
  possession: { type: Number, default: 0 },
  total_shots: { type: Number, default: 0 },
  shots_on_target: { type: Number, default: 0 },
  shots_off_target: { type: Number, default: 0 },
  passes: { type: Number, default: 0 },
  fouls: { type: Number, default: 0 },
  yellow_cards: { type: Number, default: 0 },
  red_cards: { type: Number, default: 0 },
  offsides: { type: Number, default: 0 },
  corners: { type: Number, default: 0 },
}, { _id: false });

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
  statistics: { type: [periodStatisticsSchema], default: [] },
  home_team: { type: teamStatisticsSchema, default: null },
  away_team: { type: teamStatisticsSchema, default: null },
}, { collection: 'matchstatistics', timestamps: true });

const MatchStatistics = mongoose.models.MatchStatistics || mongoose.model('MatchStatistics', matchStatisticsSchema, 'matchstatistics');

module.exports = MatchStatistics;
module.exports.MatchStatistics = MatchStatistics;
module.exports.matchStats = MatchStatistics;
