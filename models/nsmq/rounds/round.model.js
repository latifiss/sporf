'use strict';
const mongoose = require('mongoose');

const roundSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQEvent', required: true, index: true },
  code: { type: String, required: true, enum: ['general_questions', 'speed_race', 'problem_of_the_day', 'true_false', 'riddles', 'tie_breaker', 'custom'], trim: true },
  name: { type: String, required: true, trim: true },
  sequence: { type: Number, required: true, min: 1 },
  description: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['pending', 'in_progress', 'completed', 'skipped'], default: 'pending' },
  duration_seconds: { type: Number, min: 0 },
  question_count: { type: Number, min: 0, default: 0 },
  subjects: [{ type: String, enum: ['biology', 'chemistry', 'physics', 'mathematics', 'general', 'other'] }],
  scoring: {
    correct_points: { type: Number, default: 0 },
    incorrect_points: { type: Number, default: 0 },
    pass_points: { type: Number, default: 0 },
    clue_points: [{ clue: Number, points: Number }],
    partial_credit: { type: Boolean, default: false },
    notes: { type: String, trim: true, default: '' }
  },
  scores: [{
    school: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQSchool', required: true },
    points: { type: Number, default: 0 },
    correct: { type: Number, default: 0 },
    incorrect: { type: Number, default: 0 },
    passed: { type: Number, default: 0 }
  }],
  started_at: Date,
  completed_at: Date,
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true, collection: 'nsmq_rounds' });

roundSchema.pre('validate', function applyStandardScoring(next) {
  const defaults = {
    general_questions: { correct_points: 3, incorrect_points: 0, partial_credit: true, notes: 'Configurable baseline; apply the published season rules.' },
    speed_race: { correct_points: 3, incorrect_points: 0, partial_credit: false, notes: 'First correct response earns points; no partial credit.' },
    problem_of_the_day: { correct_points: 10, incorrect_points: 0, partial_credit: true, notes: 'Up to ten points; partial credit can be awarded.' },
    true_false: { correct_points: 2, incorrect_points: -1, partial_credit: false, notes: 'Correct: +2; incorrect: -1; passing carries no penalty.' },
    riddles: { correct_points: 0, incorrect_points: 0, partial_credit: false, clue_points: [{ clue: 1, points: 5 }, { clue: 2, points: 4 }, { clue: 3, points: 3 }], notes: 'Award points according to the clue on which the answer is found.' }
  };
  const preset = defaults[this.code];
  const hasCustomScoring = this.isModified('scoring.correct_points') || this.isModified('scoring.incorrect_points') || this.isModified('scoring.pass_points') || this.isModified('scoring.clue_points') || this.isModified('scoring.partial_credit');
  if (preset && !hasCustomScoring) {
    this.scoring = { ...preset, ...(this.scoring.notes ? { notes: this.scoring.notes } : {}) };
  }
  next();
});
roundSchema.index({ event: 1, sequence: 1 }, { unique: true });
roundSchema.index({ event: 1, code: 1 });
module.exports = mongoose.models.NSMQRound || mongoose.model('NSMQRound', roundSchema);
