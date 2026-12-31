'use strict';
const mongoose = require('mongoose');

const seasonSchema = new mongoose.Schema({
  year: { type: Number, required: true, min: 1993, unique: true, index: true },
  name: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['upcoming', 'active', 'completed', 'cancelled'], default: 'upcoming', index: true },
  start_date: Date,
  end_date: Date,
  host_city: { type: String, trim: true },
  host_venue: { type: String, trim: true },
  participating_school_count: { type: Number, min: 0, default: 0 },
  qualification_policy: {
    seeded_school_count: { type: Number, min: 0 },
    regional_winner_count: { type: Number, min: 0 },
    top_runners_up_count: { type: Number, min: 0 },
    notes: { type: String, trim: true, default: '' }
  },
  stages: [{ code: String, name: String, sequence: Number, starts_at: Date, ends_at: Date }],
  scoring_rules_version: { type: String, default: 'nsmq-standard-v1' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true, collection: 'nsmq_seasons' });

module.exports = mongoose.models.NSMQSeason || mongoose.model('NSMQSeason', seasonSchema);
