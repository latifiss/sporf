const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const teamSchema = new Schema({
  id: String,
  name: String,
  short_name: String,
  logo: String,
});

const countrySchema = new Schema({
  id: String,
  name: String,
});

const playerSchema = new Schema({
  id: String,
  name: String,
  short_name: String,
  abbreviation_name: [String],
  contract_util: Number,
  team: teamSchema,
  birthday: Number,
  market_value: Number,
  extra_score: Number,
  country: countrySchema,
  height: Number,
  deathday: String,
  retire_time: String,
  uid: String,
});

const injurySchema = new Schema({
  type: Number,
  reason: String,
  end_time: Number,
  injury_id: String,
  player_id: String,
  start_time: Number,
  competition_id: String,
  missed_matches: Number,
  player: playerSchema,
  key: String,
});

const teamInjurySchema = new Schema({
  team_id: String,
  name: String,
  injury: [injurySchema],
});

const injuryModelSchema = new Schema(
  {
    team_id: {
      type: String,
      required: true,
      index: true,
    },
    data: [teamInjurySchema],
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

injuryModelSchema.index({ 'data.injury.type': 1 });
injuryModelSchema.index({ 'data.injury.end_time': 1 });
injuryModelSchema.index({ 'data.injury.start_time': -1 });

const Injury = mongoose.model('Injury', injuryModelSchema);

module.exports = Injury;
