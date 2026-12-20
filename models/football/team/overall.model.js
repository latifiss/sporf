const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const teamSchema = new Schema({
  id: String,
  name: String,
});

const resumeEntrySchema = new Schema({
  ppm: String,
  win: Number,
  draw: Number,
  lose: Number,
  team: teamSchema,
  joined: Number,
  matches: Number,
  goal_ppt: String,
  position: Number,
  players_used: Number,
  contract_until: Number,
});

const venueSchema = new Schema({
  id: String,
  name: String,
  capacity: Number,
  countryId: String,
  country: String,
  city: String,
  updatedAt: String,
  detail: String,
});

const coachSchema = new Schema({
  id: String,
  name: String,
  logo: String,
  age: Number,
  birthday: Number,
  preferredFormation: String,
  countryId: String,
  nationality: String,
  resume: [resumeEntrySchema],
  updatedAt: Number,
});

const categorySchema = new Schema({
  id: String,
  name: String,
  updatedAt: String,
});

const countrySchema = new Schema({
  id: String,
  name: String,
  categoryId: String,
  logo: String,
  updatedAt: Number,
});

const competitionSchema = new Schema({
  id: String,
  name: String,
  shortName: String,
  logo: String,
  categoryId: String,
  countryId: String,
  tier: Number,
  curStage: String,
  curSeason: String,
  curRound: Number,
  roundCount: Number,
  newcomers: [[String]],
  mostTitles: [[String], Number],
  titleHolder: [String, Number],
  divisions: [[String]],
  primaryColor: String,
  secondaryColor: String,
  category: categorySchema,
  country: countrySchema,
  updatedAt: String,
});

const seasonSchema = new Schema({
  id: String,
  startDate: String,
  endDate: String,
  year: String,
  competitionId: String,
  updatedAt: String,
  competition: competitionSchema,
  hasPlayerStats: Number,
  hasTeamStats: Number,
  hasTable: Number,
});

const competitorSchema = new Schema({
  id: String,
  countryId: String,
  competitionId: String,
  name: String,
  shortName: String,
  coachId: String,
  logo: String,
  updatedAt: String,
  venueId: String,
  countryLogo: String,
  foundationTime: Number,
  marketValue: String,
  marketValueCurrency: String,
  totalPlayers: Number,
  foreignPlayers: Number,
  nationalPlayers: Number,
  venue: venueSchema,
  coach: coachSchema,
});

const statisticsSchema = new Schema({
  matches: Number,
  goalsScored: Number,
  goalConceded: Number,
  assists: Number,
  ballPossession: Number,
  shotsPerGame: Number,
  yellowCards: Number,
  redCards: Number,
  goals: Number,
  penalty: Number,
  shots: Number,
  shotsOnTarget: Number,
  dribble: Number,
  dribbleSucc: Number,
  clearances: Number,
  blockedShots: Number,
  tackles: Number,
  passes: Number,
  passesAccuracy: Number,
  keyPasses: Number,
  crosses: Number,
  crossesAccuracy: Number,
  longBalls: Number,
  longBallsAccuracy: Number,
  duels: Number,
  duelsWon: Number,
  fouls: Number,
  wasFouled: Number,
  goalsAgainst: Number,
  interceptions: Number,
  offsides: Number,
  yellow2redCards: Number,
  cornerKicks: Number,
  freekicks: Number,
  freekickGoals: Number,
  hitWoodwork: Number,
  fastbreaks: Number,
  fastbreakShots: Number,
  fastbreakGoals: Number,
  possLosts: Number,
  updatedAt: String,
  competitor: competitorSchema,
  season: seasonSchema,
});

const overallSchema = new Schema(
  {
    team_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    statistics: statisticsSchema,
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

overallSchema.index({ 'statistics.goalsScored': -1 });
overallSchema.index({ 'statistics.competitor.marketValue': -1 });
overallSchema.index({ 'statistics.competitor.foundationTime': 1 });

const Overall = mongoose.model('Overall', overallSchema);

module.exports = Overall;
