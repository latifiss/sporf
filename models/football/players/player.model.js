const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const playerSchema = new Schema(
  {
    player_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    shortName: {
      type: String,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    jersey_number: {
      type: Number,
      required: true,
    },
    position: {
      type: String,
      required: true,
    },
    positionKey: {
      type: String,
    },
    height: {
      type: Number,
    },
    preferredFoot: {
      type: String,
    },
    preferredfootKey: {
      type: String,
    },

    dateOfBirthTimestamp: {
      type: Number,
      index: true,
    },
    contractUntilTimestamp: {
      type: Number,
    },
    contractTextKey: {
      type: String,
    },
    retireTime: {
      type: String,
      default: '0',
    },

    nationality: {
      id: String,
      name: String,
    },
    country_name: {
      type: String,
      trim: true,
    },

    availability: { type: String, enum: ['available', 'injured', 'suspended'], default: 'available', index: true },
    availability_updated_at: { type: Date },
    injuries: [{
      injury_id: { type: String, trim: true },
      type: { type: String, enum: ['injury', 'suspension'], default: 'injury' },
      reason: { type: String, trim: true },
      start_date: Date,
      expected_return_date: Date,
      end_date: Date,
      status: { type: String, enum: ['active', 'recovered'], default: 'active' },
      missed_matches: { type: Number, min: 0, default: 0 },
      source: { type: String, trim: true },
    }],

    team: {
      id: {
        type: String,
        required: true,
      },
      name: {
        type: String,
        required: true,
        trim: true,
      },
      slug: {
        type: String,
        trim: true,
      },
      country: {
        id: String,
        name: String,
      },
      primaryUniqueTournament: {
        name: String,
        slug: String,
        category: {
          name: String,
          slug: String,
          id: String,
        },
      },
    },

    proposedMarketValue: {
      type: Number,
    },
    proposedMarketValueRaw: {
      value: Number,
      currency: String,
    },

    attributes: {
      attacking: Number,
      creativity: Number,
      technical: Number,
      defending: Number,
      tactical: Number,
    },

    has_match_statistics_players: {
      type: Number,
      default: 0,
    },
    has_seasonal_statistics_players: {
      type: Number,
      default: 0,
    },
    has_average_rating: {
      type: Number,
      default: 0,
    },
    has_injury: {
      type: Number,
      default: 0,
    },
    has_transfer: {
      type: Number,
      default: 0,
    },
    has_honor: {
      type: Number,
      default: 0,
    },
    has_career: {
      type: Number,
      default: 0,
    },

    image_url: {
      type: String,
      trim: true,
    },
    deathday: {
      type: String,
      default: '0',
    },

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

playerSchema.index({ 'team.id': 1, position: 1 });
playerSchema.index({ 'team.id': 1, availability: 1 });
playerSchema.index({ availability: 1, 'injuries.status': 1 });
playerSchema.index({ nationality: 1, position: 1 });
playerSchema.index({ proposedMarketValue: -1 });

const Player = mongoose.model('Player', playerSchema);

module.exports = Player;
