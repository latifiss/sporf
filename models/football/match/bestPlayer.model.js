const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const bestPlayersSchema = new Schema({
  match_id: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  bestHomeTeamPlayers: [
    {
      label: {
        type: String,
        required: true,
        trim: true,
      },
      player: {
        name: {
          type: String,
          required: true,
          trim: true,
        },
        id: {
          type: String,
          required: true,
          trim: true,
        },
        slug: {
          type: String,
          required: true,
          trim: true,
        },
      },
      goals: {
        type: Number,
        required: true,
      },
      assists: {
        type: Number,
        required: true,
      },
      value: {
        type: String,
        required: true,
        trim: true,
      },
    },
  ],
  bestAwayTeamPlayers: [
    {
      label: {
        type: String,
        required: true,
        trim: true,
      },
      player: {
        name: {
          type: String,
          required: true,
          trim: true,
        },
        id: {
          type: String,
          required: true,
          trim: true,
        },
        slug: {
          type: String,
          required: true,
          trim: true,
        },
      },
      goals: {
        type: Number,
        required: true,
      },
      assists: {
        type: Number,
        required: true,
      },
      value: {
        type: String,
        required: true,
        trim: true,
      },
    },
  ],
  mvp: {
    type: String,
    required: false,
    trim: true,
    default: '',
  },
});

const BestPlayers = mongoose.model('BestPlayers', bestPlayersSchema);

module.exports = BestPlayers;
