const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const historicalEntrySchema = new Schema({
  season_id: String,
  season_year: String,
  competition_id: String,
  competition_name: String,
  title: String,
  competition_type: String,
  honor_id: String,
});

const yearDataSchema = new Schema({
  year: String,
  historical: [historicalEntrySchema],
});

const historicalSchema = new Schema(
  {
    team_id: {
      type: String,
      required: true,
      index: true,
    },
    data: [yearDataSchema],
    code: Number,
    message: String,
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

historicalSchema.index({ 'data.year': -1 });
historicalSchema.index({ 'data.historical.competition_name': 1 });

const Historical = mongoose.model('Historical', historicalSchema);

module.exports = Historical;
