const mongoose = require('mongoose');

const TransferSchema = new mongoose.Schema(
  {
    competition_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Competition',
      required: true,
    },
    player: {
      id: String,
      name: String,
      slug: String,
      shortName: String,
      position: String,
      mainPosition: String,
    },
    contractUntil: Number,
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
      value: mongoose.Schema.Types.Mixed,
      currency: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Transfer', TransferSchema);
