const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const competitionSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  image_url: {
    type: String,
    required: true,
    trim: true,
  },
  slug: {
    type: String,
    required: true,
    trim: true,
  },
  competition_id: {
    type: Number,
    required: true,
    unique: true,
  },
  country_name: {
    type: String,
    required: true,
    trim: true,
  },
  country_alpha2: {
    type: String,
    required: true,
    trim: true,
  },
  sport_name: {
    type: String,
    required: true,
    trim: true,
    default: 'Football',
  },
  sport_slug: {
    type: String,
    required: true,
    trim: true,
    default: 'football',
  },
  primary_color: {
    type: String,
    required: true,
    trim: true,
  },
  secondary_color: {
    type: String,
    required: true,
    trim: true,
  },
  text_color: {
    type: String,
    required: true,
    trim: true,
  },
});

const Competition = mongoose.model('Competition', competitionSchema);

module.exports = Competition;
