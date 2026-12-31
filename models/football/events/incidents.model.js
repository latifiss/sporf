const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  id: { type: String, required: true, trim: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, trim: true },
}, { _id: false });

const coordinatesSchema = new mongoose.Schema({
  x: { type: Number, required: true },
  y: { type: Number, required: true },
}, { _id: false });

const passEventSchema = new mongoose.Schema({
  player: { type: playerSchema, required: true },
  eventType: { type: String, required: true },
  time: { type: Number, required: true },
  playerCoordinates: { type: coordinatesSchema, required: true },
  passEndCoordinates: coordinatesSchema,
  isHome: { type: Boolean, required: true },
}, { _id: false });

const timelineItemSchema = new mongoose.Schema({
  text: String,
  period: { type: Number, required: true },
  time: { type: Number, required: true },
  timeSec: Number,
  incidentType: {
    type: String,
    required: true,
    enum: ['period', 'card', 'injuryTime', 'substitution', 'goal', 'corner'],
  },
  homeScore: Number,
  awayScore: Number,
  isHome: Boolean,
  player: playerSchema,
  assist1: playerSchema,
  incidentClass: { type: String, enum: ['regular', 'ownGoal', 'yellow', 'red', 'penalty', ''] },
  addedTime: Number,
  length: Number,
  playerIn: playerSchema,
  playerOut: playerSchema,
  subReason: String,
  substitutionDetails: {
    playerIn: playerSchema,
    playerOut: playerSchema,
    subReason: String,
  },
  footballPassingNetworkAction: [passEventSchema],
  confirmed: { type: Boolean, default: null },
  sequence: mongoose.Schema.Types.Mixed,
}, { _id: false });

const incidentSchema = new mongoose.Schema({
  match_id: { type: String, required: true, trim: true, unique: true },
  timeline: { type: [timelineItemSchema], default: [] },
  corners: [{
    time: Number,
    isHome: Boolean,
    player: playerSchema,
  }],
  cards: [{
    time: Number,
    isHome: Boolean,
    player: playerSchema,
    incidentClass: String,
  }],
  goals: [{
    time: Number,
    isHome: Boolean,
    player: playerSchema,
    assist1: playerSchema,
    incidentClass: String,
  }],
  has_event: { type: Boolean, default: false },
  from_provider: { type: Number, default: null },
  updated_at: { type: Number, default: () => Math.floor(Date.now() / 1000) },
  created_at: { type: Number, default: () => Math.floor(Date.now() / 1000) },
}, { timestamps: false, collection: 'incidents' });

incidentSchema.index({ match_id: 1 }, { unique: true });
incidentSchema.index({ 'timeline.time': 1 });
incidentSchema.index({ 'goals.time': 1 });
incidentSchema.index({ updated_at: -1 });

const Incident = mongoose.models.Incident || mongoose.model('Incident', incidentSchema);
module.exports = Incident;
module.exports.Incident = Incident;
module.exports.Incidents = Incident;
