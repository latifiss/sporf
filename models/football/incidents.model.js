const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true },
});

const substitutionSchema = new mongoose.Schema({
  playerIn: { type: playerSchema, required: true },
  playerOut: { type: playerSchema, required: true },
  subReason: { type: String, required: true }, // e.g., "Tactical"
});

const coordinatesSchema = new mongoose.Schema({
  x: { type: Number, required: true },
  y: { type: Number, required: true },
});

const passEventSchema = new mongoose.Schema({
  player: { type: playerSchema, required: true },
  eventType: { type: String, required: true }, // 'pass', 'goal', 'other'
  time: { type: Number, required: true },
  playerCoordinates: { type: coordinatesSchema, required: true },
  passEndCoordinates: { type: coordinatesSchema },
  isHome: { type: Boolean, required: true },
});

const incidentSchema = new mongoose.Schema(
  {
    // Basic incident info
    text: { type: String },
    period: { type: Number, required: true }, // 1 for first half, 2 for second half
    time: { type: Number, required: true }, // minute of the match
    timeSec: { type: Number }, // second of the match
    addedTime: { type: Number }, // added/injury time

    // Incident type classification
    incidentType: {
      type: String,
      required: true,
      enum: ['goal', 'card', 'substitution', 'period', 'corner'],
    },
    incidentClass: {
      type: String,
      enum: ['regular', 'ownGoal', 'yellow', 'red', 'penalty', ''],
    },

    // Score information
    homeScore: { type: Number },
    awayScore: { type: Number },

    // Team information
    isHome: { type: Boolean },

    // Player involved
    player: { type: playerSchema },
    assist1: { type: playerSchema },

    // Substitution-specific fields
    substitutionDetails: { type: substitutionSchema },

    // Detailed passing network for goals
    footballPassingNetworkAction: [passEventSchema],

    // Confirmation status
    confirmed: { type: Boolean, default: null },

    // Sequence information
    sequence: { type: mongoose.Schema.Types.Mixed }, // For any sequence data
  },
  {
    timestamps: true,
  }
);

// Create the model
const Incident = mongoose.model('Incident', incidentSchema);

module.exports = Incident;
