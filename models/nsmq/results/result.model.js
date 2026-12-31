'use strict';
const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQEvent', required: true, unique: true, index: true },
  season_year: { type: Number, required: true, index: true },
  type: { type: String, enum: ['regional', 'qualifiers', 'nationals', 'friendly'], required: true },
  stage: { type: String, trim: true, default: '' },
  schools: [{
    school: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQSchool', required: true },
    total_points: { type: Number, default: 0 },
    round_breakdown: [{
      round: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQRound' },
      round_name: String,
      points: { type: Number, default: 0 }
    }],
    position: Number,
    qualified: { type: Boolean, default: false }
  }],
  winner: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQSchool', default: null },
  tie_breaker_required: { type: Boolean, default: false },
  tie_breaker_event: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQEvent', default: null },
  finalized_at: Date,
  source_url: { type: String, trim: true, default: '' },
  notes: { type: String, trim: true, default: '' }
}, { timestamps: true, collection: 'nsmq_results' });

resultSchema.index({ season_year: 1, type: 1, stage: 1 });
resultSchema.index({ 'schools.school': 1, season_year: -1 });
module.exports = mongoose.models.NSMQResult || mongoose.model('NSMQResult', resultSchema);
