const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const scoreSchema = new Schema({
  current: Number,
  display: Number,
  period1: Number,
  period2: Number,
  corner: Number,
  yellow_card: Number,
  red_card: Number,
  overTime_score: Number,
  penalty_score: Number,
  overTime_score_only: Number,
  ft_score_only: Number,
});

const categorySchema = new Schema({
  name: String,
  slug: String,
  id: String,
  flag: String,
});

const tournamentSchema = new Schema({
  id: String,
  priority: Number,
  name: String,
  slug: String,
  category: categorySchema,
  group_num: Number,
});

const teamSchema = new Schema({
  id: String,
  name: String,
  slug: String,
  shortName: String,
});

const statusSchema = new Schema({
  code: Number,
  description: String,
  type: String,
});

const eventSchema = new Schema({
  id: String,
  homeScore: scoreSchema,
  tournament: tournamentSchema,
  seasonId: String,
  homeTeam: teamSchema,
  awayScore: scoreSchema,
  awayTeam: teamSchema,
  status: statusSchema,
  winnerCode: Number,
  startTimestamp: Number,
  stage_id: String,
});

const matchSchema = new Schema(
  {
    player_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    events: [eventSchema],
    incidentsMap: Schema.Types.Mixed,
    onBenchMap: Schema.Types.Mixed,
    playedForTeamMap: Schema.Types.Mixed,
    statisticsMap: Schema.Types.Mixed,
    matchMvps: [Schema.Types.Mixed],
    code: Number,
    message: String,
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

matchSchema.index({ 'events.startTimestamp': -1 });
matchSchema.index({ 'events.tournament.id': 1, 'events.startTimestamp': -1 });
matchSchema.index({ 'events.tournament.name': 1 });

const PlayerMatch = mongoose.models.PlayerMatch ||
  mongoose.model('PlayerMatch', matchSchema, 'matches');

module.exports = PlayerMatch;
