const mongoose = require('mongoose');

const TopPlayerSchema = new mongoose.Schema(
  {
    competition_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Competition',
      required: true,
    },
    season_year: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'rating',
        'goals',
        'assists',
        'penalty',
        'saves',
        'shots',
        'passes',
        'tackles',
      ],
    },
    players: [
      {
        rank: Number,
        stat: mongoose.Schema.Types.Mixed,
        statistics: {
          rating: Number,
          goals: Number,
          assists: Number,
          penalty: Number,
          saves: Number,
          id: String,
          type: String,
          appearances: Number,
        },
        playedEnough: Boolean,
        team: {
          id: String,
          name: String,
          slug: String,
          shortName: String,
        },
        player: {
          id: String,
          name: String,
          slug: String,
          shortName: String,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

TopPlayerSchema.index({ competition_id: 1, season_year: 1, category: 1 });

const TopPlayer = mongoose.models.TopPlayer || mongoose.model('TopPlayer', TopPlayerSchema);

module.exports = TopPlayer;
