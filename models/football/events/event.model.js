const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const matchSchema = new Schema({
  competition_name: {
    type: String,
    required: true,
    trim: true,
  },
  competition_id: {
    type: Number,
    default: null,
  },
  round: {
    type: String,
    required: false,
  },
  status_code: {
    type: Number,
    required: true,
  },
  status_description: {
    type: String,
    default: 'unknown',
  },
  status_type: {
    type: String,
    default: 'unknown',
  },
  winner_code: {
    type: Number,
    enum: [1, 2, 3],
    required: false,
  },
  venue_name: {
    type: String,
    required: false,
  },
  venue_city: {
    type: String,
    required: false,
  },
  venue_country: {
    type: String,
    required: false,
  },
  home_team_name: {
    type: String,
    required: true,
    trim: true,
  },
  home_team_id: {
    type: Number,
    default: null,
  },
  away_team_name: {
    type: String,
    required: true,
    trim: true,
  },
  away_team_id: {
    type: Number,
    default: null,
  },
  homeScore_current: {
    type: Number,
    required: false,
  },
  homeScore_period1: {
    type: Number,
    required: false,
  },
  homeScore_period2: {
    type: Number,
    required: false,
  },
  homeScore_period3: {
    type: Number,
    required: false,
  },
  homeScore_period4: {
    type: Number,
    required: false,
  },
  homeScore_penalties: {
    type: Number,
    required: false,
  },
  homeScore_normaltime: {
    type: Number,
    required: false,
  },
  awayScore_current: {
    type: Number,
    required: false,
  },
  awayScore_period1: {
    type: Number,
    required: false,
  },
  awayScore_period2: {
    type: Number,
    required: false,
  },
  awayScore_period3: {
    type: Number,
    required: false,
  },
  awayScore_period4: {
    type: Number,
    required: false,
  },
  awayScore_penalties: {
    type: Number,
    required: false,
  },
  awayScore_normaltime: {
    type: Number,
    required: false,
  },
  currentPeriodStartTimestamp: {
    type: Number,
    required: false,
  },
  match_id: {
    type: String,
    trim: true,
    default: undefined,
  },
  api_event_id: {
    type: String,
    trim: true,
    default: null,
  },
  last_scraped_at: {
    type: Number,
    default: null,
  },
  last_live_scraped_at: {
    type: Number,
    default: null,
  },
  startTimestamp: {
    type: Number,
    required: false,
    min: 0,
  },
  slug: {
    type: String,
    required: false,
    trim: true,
  },
  finalResultOnly: {
    type: Boolean,
    required: false,
  },
});

matchSchema.index(
  { match_id: 1 },
  {
    name: 'uniq_match_id',
    unique: true,
    partialFilterExpression: { match_id: { $type: 'string' } },
  }
);
matchSchema.index({ startTimestamp: -1 });
matchSchema.index({ status_type: 1, startTimestamp: 1 });
matchSchema.index({ competition_id: 1, startTimestamp: -1 });

const Event = mongoose.models.Match || mongoose.model('Match', matchSchema);

module.exports = { Event, Match: Event };
