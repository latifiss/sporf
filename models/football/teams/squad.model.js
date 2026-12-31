const mongoose = require('mongoose');

const squadSchema = new mongoose.Schema({
  team_id: { type: Number, required: true, unique: true, index: true, ref: 'Team' },
  players: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Player' }],
  season_id: { type: String, trim: true },
  updated_at: { type: Date, default: Date.now },
}, { timestamps: true });

squadSchema.index({ players: 1 });

module.exports = mongoose.models.Squad || mongoose.model('Squad', squadSchema);
