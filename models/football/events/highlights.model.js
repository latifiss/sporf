const Highlight = (() => {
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

return mongoose.models.Highlight || mongoose.model('Highlight', highlightSchema);

})();

const Media = (() => {
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const mediaSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  subtitle: {
    type: String,
    trim: true,
    default: '',
  },
  video_url: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function (v) {
        return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/.test(v);
      },
      message: 'Please provide a valid YouTube URL',
    },
  },
  source_url: {
    type: String,
    trim: true,
    default: '',
  },
  thumbnail: {
    type: String,
    trim: true,
    default: '',
  },
  thumbnail_url: {
    type: String,
    trim: true,
    default: '',
  },
  media_id: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  match_id: {
    type: String,
    required: false,
    trim: true,
    index: true,
  },
  competition_id: {
    type: Number,
    required: false,
    index: true,
  },
  competition_name: {
    type: String,
    required: false,
    trim: true,
    index: true,
  },
  key_highlight: {
    type: String,
    enum: ['Yes', 'No'],
    default: 'No',
  },
  livestream: {
    type: String,
    enum: ['Yes', 'No'],
    default: 'No',
  },
  youtube_video_id: {
    type: String,
    trim: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
});

mediaSchema.pre('save', function (next) {
  if (this.video_url) {
    const youtubeRegex =
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = this.video_url.match(youtubeRegex);
    this.youtube_video_id = match ? match[1] : null;
  }

  this.updated_at = Date.now();
  next();
});

mediaSchema.index({ media_id: 1 }, { unique: true });
mediaSchema.index({ match_id: 1 });
mediaSchema.index({ competition_id: 1 });
mediaSchema.index({ competition_name: 1 });
mediaSchema.index({ created_at: -1 });
mediaSchema.index({ key_highlight: 1 });
mediaSchema.index({ livestream: 1 });

return mongoose.models.Media || mongoose.model('Media', mediaSchema);

})();

module.exports = { Highlight, Media };
