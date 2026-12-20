const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const basketballPlayerSchema = new Schema({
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
  player_id: {
    type: Number,
    required: true,
    unique: true,
  },
  country_name: {
    type: String,
    required: true,
    trim: true,
  },
  jersey_number: {
    type: Number,
    required: true,
  },
  position: {
    type: String,
    required: true,
  },
  gender: {
    type: String,
    enum: ['M', 'F'],
    required: true,
  },
  dateOfBirthTimestamp: {
    type: Number,
  },
  team_name: {
    type: String,
    required: true,
    trim: true,
  },
  team_id: {
    type: Number,
    required: true,
    unique: true,
  },
});

const BasketballPlayer = mongoose.model(
  'BasketballPlayer',
  basketballPlayerSchema
);

module.exports = BasketballPlayer;
