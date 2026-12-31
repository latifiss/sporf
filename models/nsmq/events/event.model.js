'use strict';
const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQSchool', required: true },
  seed: { type: Number, min: 1 },
  lane: { type: String, trim: true },
  starting_points: { type: Number, default: 0 },
  final_score: { type: Number, default: 0 },
  position: { type: Number, min: 1 },
  outcome: { type: String, enum: ['pending', 'qualified', 'eliminated', 'winner', 'runner_up'], default: 'pending' },
  qualification_note: { type: String, trim: true, default: '' }
}, { _id: false });

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
  event_code: { type: String, trim: true, uppercase: true, index: true },
  season: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQSeason', required: true, index: true },
  season_year: { type: Number, required: true, index: true },
  type: { type: String, enum: ['regional', 'qualifiers', 'nationals', 'friendly'], required: true, index: true },
  stage: { type: String, enum: ['regional_qualifiers', 'preliminary', 'one_eighth', 'quarter_final', 'semi_final', 'grand_final', 'friendly', 'other'], default: 'other', index: true },
  stage_name: { type: String, trim: true, default: '' },
  region: { type: String, trim: true, index: true },
  zone: { type: String, trim: true },
  contest_number: { type: Number, min: 1 },
  contest_label: { type: String, trim: true, default: '' },
  scheduled_at: { type: Date, index: true },
  started_at: Date,
  ended_at: Date,
  venue: { name: String, city: String, region: String, address: String },
  status: { type: String, enum: ['scheduled', 'live', 'completed', 'postponed', 'cancelled'], default: 'scheduled', index: true },
  quiz_mistress: { type: String, trim: true },
  host: { type: String, trim: true },
  participants: { type: [participantSchema], validate: [
    { validator: v => v.length >= 2 && v.length <= 4, message: 'A contest must have between two and four participating schools.' },
    { validator: v => new Set(v.map(item => String(item.school))).size === v.length, message: 'A school may only appear once in a contest.' }
  ] },
  rounds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'NSMQRound' }],
  winner: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQSchool', default: null },
  notes: { type: String, trim: true, default: '' },
  source_url: { type: String, trim: true, default: '' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true, collection: 'nsmq_events' });

eventSchema.pre('validate', function initializeParticipantScores(next) {
  if (this.isNew) {
    this.participants.forEach(participant => {
      if (participant.final_score === 0 && participant.starting_points) participant.final_score = participant.starting_points;
    });
  }
  next();
});
eventSchema.index({ season_year: 1, type: 1, stage: 1, scheduled_at: 1 });
eventSchema.index({ 'participants.school': 1, season_year: -1 });
eventSchema.index({ region: 1, scheduled_at: -1 });
module.exports = mongoose.models.NSMQEvent || mongoose.model('NSMQEvent', eventSchema);
