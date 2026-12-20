const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const transferHistorySchema = new Schema({
  player: {
    name: String,
    slug: String,
    position: String,
  },
  transferFrom: {
    id: String,
    name: String,
    slug: String,
  },
  transferTo: {
    id: String,
    name: String,
    slug: String,
  },
  type: Number,
  transferFee: Number,
  transferFeeDescription: String,
  transferDateTimestamp: Number,
  transferFeeRaw: {
    value: Number,
  },
});

const transferSchema = new Schema(
  {
    player_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    transferHistory: [transferHistorySchema],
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

transferSchema.index({ 'transferHistory.transferDateTimestamp': -1 });
transferSchema.index({ 'transferHistory.transferFee': -1 });

const Transfer = mongoose.model('Transfer', transferSchema);

module.exports = Transfer;
