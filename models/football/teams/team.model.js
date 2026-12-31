const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  team_id: { type: Number, required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true, index: true },
  slug: { type: String, required: true, trim: true, unique: true },
  short_name: { type: String, required: true, trim: true },
  fullName: { type: String, trim: true },
  nameCode: { type: String, trim: true },
  image_url: { type: String, trim: true },
  gender: { type: String, enum: ['M', 'F'] },
  country_name: { type: String, required: true, trim: true, index: true },
  country_alpha2: { type: String, trim: true, uppercase: true, index: true },
  sport_name: { type: String, default: 'Football', trim: true },
  sport_slug: { type: String, default: 'football', trim: true },
  isNational: { type: Boolean, default: false },
  colors: {
    primary: { type: String, trim: true },
    secondary: { type: String, trim: true },
    text: { type: String, trim: true },
  },
  stadium: {
    name: { type: String, trim: true },
    city: { type: String, trim: true },
    capacity: { type: Number, min: 0 },
    image_url: { type: String, trim: true },
  },
  foundation_timestamp: Number,
  league_name: { type: String, trim: true, index: true },
  league_id: { type: Number, index: true },
  primary_color: { type: String, trim: true },
  secondary_color: { type: String, trim: true },
  text_color: { type: String, trim: true },
  competition: {
    id: { type: Number, index: true },
    name: { type: String, trim: true, index: true },
  },
}, { timestamps: true, strict: true });

teamSchema.index({ 'competition.id': 1, country_alpha2: 1 });
teamSchema.index({ name: 'text', short_name: 'text', fullName: 'text' });

module.exports = mongoose.models.Team || mongoose.model('Team', teamSchema);
