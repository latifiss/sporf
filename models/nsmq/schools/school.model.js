'use strict';
const mongoose = require('mongoose');

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, index: true },
  slug: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
  short_name: { type: String, trim: true, default: '' },
  school_code: { type: String, trim: true, uppercase: true, sparse: true, unique: true },
  region: { type: String, trim: true, index: true },
  district: { type: String, trim: true },
  town: { type: String, trim: true },
  category: { type: String, enum: ['public', 'private', 'technical', 'other'], default: 'public' },
  school_type: { type: String, enum: ['SHS', 'SHTS', 'STEM', 'other'], default: 'SHS' },
  logo_url: { type: String, trim: true, default: '' },
  website: { type: String, trim: true, default: '' },
  x_url: { type: String, trim: true, default: '' },
  facebook_url: { type: String, trim: true, default: '' },
  instagram_url: { type: String, trim: true, default: '' },
  tiktok_url: { type: String, trim: true, default: '' },
  is_active: { type: Boolean, default: true, index: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true, collection: 'nsmq_schools' });

schoolSchema.index({ region: 1, name: 1 });
schoolSchema.index({ name: 'text', short_name: 'text', town: 'text' });
module.exports = mongoose.models.NSMQSchool || mongoose.model('NSMQSchool', schoolSchema);
