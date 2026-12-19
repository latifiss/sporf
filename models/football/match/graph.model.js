const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const graphSchema = new Schema({
  match_id: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  periodCount: {
    type: Number,
    required: true,
  },
  periodTime: {
    type: Number,
    required: true,
  },
  points: {
    type: Map,
    of: Number,
    required: true,
  },
  graphPoints: {
    type: [
      {
        minute: Number,
        value: Number,
      },
    ],
    required: true,
  },
});

const Graph = mongoose.model('Graph', graphSchema);

module.exports = Graph;
