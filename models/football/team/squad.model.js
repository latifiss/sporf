const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const countrySchema = new Schema({
  id: String,
  nationality: String,
});

const teamSchema = new Schema({
  id: String,
  name: String,
  slug: String,
  shortName: String,
});

const playerSchema = new Schema({
  id: String,
  name: String,
  slug: String,
  age: Number,
  position: String,
  country: countrySchema,
  height: Number,
  marketValue: Number,
  team: teamSchema,
});

const playerStatsSchema = new Schema({
  player: playerSchema,
  total: Number,
  matches: Number,
  court: Number,
  first: Number,
  goals: Number,
  saves: Number,
  assists: Number,
  cards: Number,
  matchPlayed: Number,
});

const squadSchema = new Schema(
  {
    team_id: {
      type: String,
      required: true,
      index: true,
    },
    goalkeepers: [playerStatsSchema],
    defenders: [playerStatsSchema],
    midfielders: [playerStatsSchema],
    forwards: [playerStatsSchema],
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

squadSchema.index({ 'goalkeepers.player.marketValue': -1 });
squadSchema.index({ 'defenders.player.marketValue': -1 });
squadSchema.index({ 'midfielders.player.marketValue': -1 });
squadSchema.index({ 'forwards.player.marketValue': -1 });

const Squad = mongoose.model('Squad', squadSchema);

module.exports = Squad;
