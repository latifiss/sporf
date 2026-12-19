const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const countrySchema = new Schema({
  id: String,
  name: String,
});

const playerSchema = new Schema({
  id: String,
  name: String,
  slug: String,
  position: String,
  shirtNumber: Number,
  country: countrySchema,
  dateOfBirthTimestamp: Number,
  age: Number,
  height: Number,
  marketValue: Number,
});

const playerEntrySchema = new Schema({
  player: playerSchema,
});

const teamPlayersSchema = new Schema(
  {
    team_id: {
      type: String,
      required: true,
      index: true,
    },
    players: [playerEntrySchema],
    foreignPlayers: Number,
    nationalPlayers: Number,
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

teamPlayersSchema.index({ 'players.player.position': 1 });
teamPlayersSchema.index({ 'players.player.marketValue': -1 });
teamPlayersSchema.index({ 'players.player.shirtNumber': 1 });

const TeamPlayers = mongoose.model('TeamPlayers', teamPlayersSchema);

module.exports = TeamPlayers;
