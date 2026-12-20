const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const incidentsSchema = new Schema(
  {
    timeline: [
      {
        text: String,
        period: Number,
        time: Number,
        timeSec: Number,
        incidentType: {
          type: String,
          enum: [
            'period',
            'card',
            'injuryTime',
            'substitution',
            'goal',
            'corner',
          ],
        },
        homeScore: Number,
        awayScore: Number,
        isHome: Boolean,
        player: {
          id: String,
          name: String,
          slug: String,
        },
        assist1: {
          id: String,
          name: String,
          slug: String,
        },
        incidentClass: String,
        addedTime: Number,
        length: Number,
        playerIn: {
          id: String,
          name: String,
          slug: String,
        },
        playerOut: {
          id: String,
          name: String,
          slug: String,
        },
        subReason: String,
      },
    ],
    corners: [
      {
        time: Number,
        isHome: Boolean,
        player: {
          id: String,
          name: String,
          slug: String,
        },
      },
    ],
    cards: [
      {
        time: Number,
        isHome: Boolean,
        player: {
          id: String,
          name: String,
          slug: String,
        },
        incidentClass: String,
      },
    ],
    goals: [
      {
        time: Number,
        isHome: Boolean,
        player: {
          id: String,
          name: String,
          slug: String,
        },
        assist1: {
          id: String,
          name: String,
          slug: String,
        },
        incidentClass: String,
      },
    ],
    has_event: Boolean,
    from_provider: Number,
    match_id: {
      type: String,
      required: true,
      trim: true,
    },
    updated_at: {
      type: Number,
      default: () => Math.floor(Date.now() / 1000),
    },
    created_at: {
      type: Number,
      default: () => Math.floor(Date.now() / 1000),
    },
  },
  {
    timestamps: false,
  },
);

incidentsSchema.index({ match_id: 1 }, { unique: true });
incidentsSchema.index({ 'timeline.time': 1 });
incidentsSchema.index({ 'goals.time': 1 });
incidentsSchema.index({ updated_at: -1 });

const Incidents = mongoose.model('Incidents', incidentsSchema);

module.exports = Incidents;
