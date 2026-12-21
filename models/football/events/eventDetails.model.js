const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const categorySchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  slug: {
    type: String,
    required: true,
    trim: true,
  },
  id: {
    type: String,
    required: true,
    trim: true,
  },
  flag: {
    type: String,
    required: false,
    trim: true,
    default: '',
  },
  logo: {
    type: String,
    required: false,
    trim: true,
    default: '',
  },
});

const tournamentSchema = new Schema({
  id: {
    type: String,
    required: true,
    trim: true,
  },
  priority: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  slug: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: categorySchema,
    required: true,
  },
  logo: {
    type: String,
    required: false,
    trim: true,
    default: '',
  },
  group_num: {
    type: Number,
    required: true,
  },
  uniqueTournament: {
    id: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: categorySchema,
      required: true,
    },
  },
});

const roundInfoSchema = new Schema({
  round: {
    type: Number,
    required: true,
  },
});

const statusSchema = new Schema({
  code: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    required: true,
    trim: true,
  },
});

const teamSchema = new Schema({
  id: {
    type: String,
    required: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  slug: {
    type: String,
    required: true,
    trim: true,
  },
  shortName: {
    type: String,
    required: true,
    trim: true,
  },
  sport: {
    type: Object,
    required: false,
    default: {},
  },
  userCount: {
    type: Number,
    required: false,
    default: -1,
  },
  disabled: {
    type: Boolean,
    required: false,
    default: false,
  },
  type: {
    type: Number,
    required: false,
    default: -1,
  },
  country: {
    type: Object,
    required: false,
    default: {},
  },
  subTeams: {
    type: [Object],
    required: false,
    default: [],
  },
  teamColors: {
    type: Object,
    required: false,
    default: {},
  },
  logo: {
    type: String,
    required: false,
    trim: true,
    default: '',
  },
});

const scoreSchema = new Schema({
  current: {
    type: Number,
    required: true,
  },
  display: {
    type: Number,
    required: true,
  },
  period1: {
    type: Number,
    required: true,
  },
  period2: {
    type: Number,
    required: true,
  },
  corner: {
    type: Number,
    required: true,
  },
  yellow_card: {
    type: Number,
    required: true,
  },
  red_card: {
    type: Number,
    required: true,
  },
  overTime_score: {
    type: Number,
    required: true,
  },
  penalty_score: {
    type: Number,
    required: true,
  },
  overTime_score_only: {
    type: Number,
    required: true,
  },
  ft_score_only: {
    type: Number,
    required: true,
  },
});

const timeSchema = new Schema({
  announcedInjuryTime: {
    type: Number,
    required: true,
  },
});

const refereeStatsSchema = new Schema({
  total_match: {
    type: Number,
    required: true,
  },
  total_red_card: {
    type: Number,
    required: true,
  },
  total_yellow_card: {
    type: Number,
    required: true,
  },
});

const refereeSchema = new Schema({
  id: {
    type: String,
    required: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  country: {
    id: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  stats: {
    type: refereeStatsSchema,
    required: true,
  },
});

const venueSchema = new Schema({
  id: {
    type: String,
    required: true,
    trim: true,
  },
  city: {
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  stadium: {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: true,
    },
  },
  country: {
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
});

const seasonSchema = new Schema({
  id: {
    type: String,
    required: true,
    trim: true,
  },
  year: {
    type: String,
    required: false,
    trim: true,
    default: '',
  },
  editor: {
    type: Boolean,
    required: false,
    default: false,
  },
  seasonCoverageInfo: {
    type: Object,
    required: false,
    default: {},
  },
});

const aggScoreSchema = new Schema({
  home_score: {
    type: Number,
    required: true,
  },
  away_score: {
    type: Number,
    required: true,
  },
  related_id: {
    type: String,
    required: false,
    trim: true,
    default: '',
  },
});

const quickStatsSchema = new Schema({
  shotOnTarget: {
    type: [Number],
    required: true,
  },
});

const environmentSchema = new Schema({
  weather: {
    type: Number,
    required: true,
  },
  pressure: {
    type: String,
    required: true,
    trim: true,
  },
  temperature: {
    type: String,
    required: true,
    trim: true,
  },
  wind: {
    type: String,
    required: true,
    trim: true,
  },
  humidity: {
    type: String,
    required: true,
    trim: true,
  },
});

const goalScorerSchema = new Schema({
  id: {
    type: String,
    required: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  min: {
    type: String,
    required: true,
    trim: true,
  },
});

const scoresDetailSchema = new Schema({
  home: {
    type: [goalScorerSchema],
    required: true,
  },
  away: {
    type: [goalScorerSchema],
    required: true,
  },
  homeIncidentPen: {
    type: [Object],
    required: false,
    default: [],
  },
  awayIncidentPen: {
    type: [Object],
    required: false,
    default: [],
  },
});

const matchSchema = new Schema({
  id: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  startTimestamp: {
    type: Number,
    required: true,
  },
  startDt: {
    type: String,
    required: true,
    trim: true,
  },
  tournament: {
    type: tournamentSchema,
    required: true,
  },
  roundInfo: {
    type: roundInfoSchema,
    required: true,
  },
  slug: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: statusSchema,
    required: true,
  },
  winnerCode: {
    type: Number,
    required: true,
  },
  homeTeam: {
    type: teamSchema,
    required: true,
  },
  awayTeam: {
    type: teamSchema,
    required: true,
  },
  homeScore: {
    type: scoreSchema,
    required: true,
  },
  awayScore: {
    type: scoreSchema,
    required: true,
  },
  time: {
    type: timeSchema,
    required: true,
  },
  referee: {
    type: refereeSchema,
    required: true,
  },
  venue: {
    type: venueSchema,
    required: true,
  },
  lineup: {
    type: Number,
    required: true,
  },
  stage_id: {
    type: String,
    required: true,
    trim: true,
  },
  season: {
    type: seasonSchema,
    required: true,
  },
  agg_score: {
    type: aggScoreSchema,
    required: true,
  },
  has_standing: {
    type: Boolean,
    required: true,
  },
  has_player_stats: {
    type: Boolean,
    required: true,
  },
  has_bracket: {
    type: Boolean,
    required: true,
  },
  quick_stats: {
    type: quickStatsSchema,
    required: true,
  },
  environment: {
    type: environmentSchema,
    required: true,
  },
  has_highlight: {
    type: Boolean,
    required: true,
  },
  has_commentary: {
    type: Boolean,
    required: true,
  },
  has_advanced_stats: {
    type: Boolean,
    required: true,
  },
  scores_detail: {
    type: scoresDetailSchema,
    required: true,
  },
});

const FootballMatch = mongoose.model('FootballMatch', matchSchema);

module.exports = FootballMatch;
