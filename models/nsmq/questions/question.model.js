'use strict';
const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQSchool', required: true },
  answer: { type: String, trim: true, default: '' },
  is_correct: { type: Boolean },
  points_awarded: { type: Number, default: 0 },
  response_time_ms: { type: Number, min: 0 },
  clue_reached: { type: Number, min: 1 },
  answered_at: Date,
  was_buzzed: { type: Boolean, default: false },
  note: { type: String, trim: true, default: '' }
}, { _id: false });

const questionSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQEvent', required: true, index: true },
  round: { type: mongoose.Schema.Types.ObjectId, ref: 'NSMQRound', required: true, index: true },
  sequence: { type: Number, required: true, min: 1 },
  subject: { type: String, enum: ['biology', 'chemistry', 'physics', 'mathematics', 'general', 'other'], default: 'general', index: true },
  type: { type: String, enum: ['open_ended', 'multiple_choice', 'true_false', 'problem', 'riddle', 'bonus', 'custom'], default: 'open_ended' },
  prompt: { type: String, required: true, trim: true },
  options: [{ label: String, value: String }],
  correct_answer: { type: String, select: false, default: '' },
  accepted_answers: [{ type: String }],
  explanation: { type: String, select: false, default: '' },
  points: { type: Number, default: null, min: 0 },
  penalty_points: { type: Number, default: null, min: 0 },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  clues: [{ sequence: Number, text: String, points: Number }],
  status: { type: String, enum: ['draft', 'active', 'answered', 'skipped'], default: 'draft' },
  answers: { type: [answerSchema], default: [], select: false },
  source: { type: String, trim: true, default: '' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true, collection: 'nsmq_questions' });

questionSchema.index({ event: 1, round: 1, sequence: 1 }, { unique: true });
questionSchema.index({ subject: 1, difficulty: 1 });
module.exports = mongoose.models.NSMQQuestion || mongoose.model('NSMQQuestion', questionSchema);
