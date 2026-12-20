const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const honourSchema = new Schema({
  id: String,
  honor_id: String,
  honor_name: String,
  season: String,
  competition_id: String,
  competition_name: String,
  total: Number,
  last: String,
});

const honoursSchema = new Schema(
  {
    team_id: {
      type: String,
      required: true,
      index: true,
    },
    data: [honourSchema],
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

honoursSchema.index({ 'data.total': -1 });
honoursSchema.index({ 'data.last': -1 });
honoursSchema.index({ 'data.competition_name': 1 });

const Honour = mongoose.model('Honour', honoursSchema);

module.exports = Honour;
