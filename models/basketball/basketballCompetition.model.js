const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const basketballCompetitionSchema = new Schema({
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
    default: 'Basketball',
  },
  sport_slug: {
    type: String,
    required: true,
    trim: true,
    default: 'basketball',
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

const BasketballCompetition = mongoose.model(
  'BasketballCompetition',
  basketballCompetitionSchema
);

module.exports = BasketballCompetition;
