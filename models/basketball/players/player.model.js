const mongoose = require('mongoose');

const basketballPlayerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  image_url: { type: String, required: true, trim: true },
  slug: { type: String, required: true, trim: true },
  player_id: { type: Number, required: true, unique: true, index: true },
  country_name: { type: String, required: true, trim: true },
  jersey_number: { type: Number, required: true },
  position: { type: String, required: true, trim: true },
  gender: { type: String, enum: ['M', 'F'], required: true },
  dateOfBirthTimestamp: { type: Number },
  team_name: { type: String, required: true, trim: true },
  team_id: { type: Number, required: true, index: true }
}, { timestamps: true });

basketballPlayerSchema.index({ team_id: 1, jersey_number: 1 });
basketballPlayerSchema.index({ country_name: 1, name: 1 });
basketballPlayerSchema.index({ position: 1, name: 1 });

module.exports = mongoose.models.BasketballPlayer ||
  mongoose.model('BasketballPlayer', basketballPlayerSchema);
