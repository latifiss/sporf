const mongoose = require('mongoose');

const competitionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  full_name: { type: String, trim: true, default: null },
  image_url: { type: String, trim: true, default: null },
  slug: { type: String, required: true, trim: true, index: true },
  competition_id: { type: Number, required: true, unique: true, index: true },
  country_name: { type: String, trim: true, default: null },
  country_alpha2: { type: String, uppercase: true, trim: true, default: null },
  sport_name: { type: String, trim: true, default: 'Football' },
  sport_slug: { type: String, trim: true, default: 'football' },
  format: { type: String, enum: ['league', 'cup', 'tournament', 'international', 'friendly', 'other'], default: 'league' },
  competition_type: { type: String, trim: true, default: null },
  gender: { type: String, enum: ['men', 'women', 'mixed', 'unknown'], default: 'unknown' },
  age_group: { type: String, trim: true, default: null },
  governing_body: { type: String, trim: true, default: null },
  season_format: { type: String, enum: ['calendar_year', 'split_year', 'multi_year', 'none', 'other'], default: 'split_year' },
  current_season: { type: String, trim: true, default: null },
  start_date: { type: Date, default: null },
  end_date: { type: Date, default: null },
  primary_color: { type: String, trim: true, default: null },
  secondary_color: { type: String, trim: true, default: null },
  text_color: { type: String, trim: true, default: null },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

competitionSchema.index({ country_name: 1, name: 1 });
competitionSchema.index({ sport_slug: 1, format: 1 });

module.exports = mongoose.models.Competition || mongoose.model('Competition', competitionSchema);
