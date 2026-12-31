const mongoose = require('mongoose');

const competitionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  image_url: { type: String, required: true, trim: true },
  slug: { type: String, required: true, trim: true, index: true },
  competition_id: { type: Number, required: true, unique: true, index: true },
  country_name: { type: String, required: true, trim: true },
  country_alpha2: { type: String, required: true, uppercase: true, trim: true },
  sport_name: { type: String, required: true, trim: true, default: 'Basketball' },
  sport_slug: { type: String, required: true, trim: true, default: 'basketball' },
  primary_color: { type: String, required: true, trim: true },
  secondary_color: { type: String, required: true, trim: true },
  text_color: { type: String, required: true, trim: true }
}, { timestamps: true });

competitionSchema.index({ country_name: 1, name: 1 });
competitionSchema.index({ sport_slug: 1, name: 1 });

module.exports = mongoose.models.BasketballCompetition ||
  mongoose.model('BasketballCompetition', competitionSchema, 'competitions');
