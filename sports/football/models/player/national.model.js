const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const nationalSchema = new Schema(
  {
    player_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    matches_total: String,
    goals: String,
    assists: String,
    yellow_cards: String,
    red_cards: String,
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

nationalSchema.index({ goals: -1 });
nationalSchema.index({ matches_total: -1 });

const National = mongoose.model('National', nationalSchema);

module.exports = National;
