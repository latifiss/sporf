const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const basketballTeamSchema = new Schema({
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
  short_name: {
    type: String,
    required: true,
    trim: true,
  },
  fullName: {
    type: String,
    required: true,
    trim: true,
  },
  nameCode: {
    type: String,
    required: true,
    trim: true,
  },
  gender: {
    type: String,
    enum: ['M', 'F'],
    required: true,
  },
  team_id: {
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
  stadium_city_name: {
    type: String,
    required: false,
    trim: true,
  },
  stadium_name: {
    type: String,
    required: false,
    trim: true,
  },
  stadium_capacity: {
    type: Number,
  },
  stadium_image: {
    type: String,
    required: false,
    trim: true,
  },
  foundationDateTimestamp: {
    type: Number,
  },
  isNational: {
    type: String,
    enum: ['true', 'false'],
    required: true,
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
  league_name: {
    type: String,
    required: true,
    trim: true,
  },
  league_id: {
    type: Number,
    required: true,
  },
});

const BasketballTeam = mongoose.model('BasketballTeam', basketballTeamSchema);

module.exports = BasketballTeam;
