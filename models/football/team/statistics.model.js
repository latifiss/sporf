const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const summaryStatSchema = new Schema({
  matches: Number,
  goals_scored: Number,
  goal_conceded: Number,
  assists: Number,
});

const attackingStatSchema = new Schema({
  goals: Number,
  scoring_frequency: Number,
  goals_per_game: Number,
  shots_per_game: Number,
  shots_on_target_per_game: Number,
  goal_conversion: Number,
  penalty_goals: Number,
});

const assistsStatSchema = new Schema({
  assists: Number,
  key_passes_per_game: Number,
});

const defendingStatSchema = new Schema({
  interceptions_per_game: Number,
  tackles_per_game: Number,
  clearances_per_game: Number,
});

const cardsStatSchema = new Schema({
  yellow_cards: Number,
  yellow2red_cards: Number,
  red_cards: Number,
});

const passingStatSchema = new Schema({
  assists: Number,
  key_passes_per_game: Number,
});

const statisticsSchema = new Schema(
  {
    team_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    season_id: String,
    competitor_id: String,
    goals: Number,
    penalty: Number,
    assists: Number,
    red_cards: Number,
    yellow_cards: Number,
    shots: Number,
    shots_on_target: Number,
    dribble: Number,
    dribble_succ: Number,
    clearances: Number,
    blocked_shots: Number,
    tackles: Number,
    passes: Number,
    passes_accuracy: Number,
    key_passes: Number,
    crosses: Number,
    crosses_accuracy: Number,
    long_balls: Number,
    long_balls_accuracy: Number,
    duels: Number,
    duels_won: Number,
    fouls: Number,
    was_fouled: Number,
    goals_against: Number,
    interceptions: Number,
    offsides: Number,
    yellow2red_cards: Number,
    corner_kicks: Number,
    ball_possession: Number,
    freekicks: Number,
    freekick_goals: Number,
    hit_woodwork: Number,
    fastbreaks: Number,
    fastbreak_shots: Number,
    fastbreak_goals: Number,
    poss_losts: Number,
    matches: Number,
    updated_at: String,
    record_updated_at: String,
    summary_stat: summaryStatSchema,
    attacking_stat: attackingStatSchema,
    assists_stat: assistsStatSchema,
    defending_stat: defendingStatSchema,
    cards_stat: cardsStatSchema,
    passing_stat: passingStatSchema,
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

statisticsSchema.index({ goals: -1 });
statisticsSchema.index({ 'attacking_stat.goals_per_game': -1 });
statisticsSchema.index({ 'defending_stat.tackles_per_game': -1 });

const Statistics = mongoose.model('Statistics', statisticsSchema);

module.exports = Statistics;
