const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const highlightSchema = new Schema({
  id: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  subtitle: {
    type: String,
    required: true,
    trim: true,
  },
  url: {
    type: String,
    required: true,
    trim: true,
  },
  thumbnail_url: {
    type: String,
    required: true,
    trim: true,
  },
  sport_event_id: {
    type: String,
    required: true,
    trim: true,
  },
  locale: {
    type: String,
    required: true,
    trim: true,
  },
  en_title: {
    type: String,
    required: true,
    trim: true,
  },
  en_subtitle: {
    type: String,
    required: true,
    trim: true,
  },
  en_url: {
    type: String,
    required: true,
    trim: true,
  },
});

const Highlight = mongoose.model('Highlight', highlightSchema);

module.exports = Highlight;
