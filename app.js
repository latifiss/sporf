require('express-async-errors');
const { connectDB } = require('./db/index');
const express = require('express');
require('dotenv').config();
const morgan = require('morgan');
const cors = require('cors');

const teamRouter = require('./routes/football/team/team.route');
const competitionRouter = require('./routes/football/competition/competition.route');
const matchRouter = require('./routes/football/match/match.route');
const footballStandingRouter = require('./routes/football/competition/standing.route');
const lineupRouter = require('./routes/football/lineup.route');
const playerRouter = require('./routes/football/player/player.route');
const matchStatsRouter = require('./routes/football/stats.route');

const rugbyteamRouter = require('./routes/rugby/team.routes');
const rugbycompetitionRouter = require('./routes/rugby/competition.routes');
const rugbyplayerRouter = require('./routes/rugby/player.routes');

const basketballteamRouter = require('./routes/basketball/team/team.routes');
const basketballcompetitionRouter = require('./routes/basketball/competition.routes');
const basketballplayerRouter = require('./routes/basketball/player.routes');

const cricketteamRouter = require('./routes/cricket/team.routes');
const cricketcompetitionRouter = require('./routes/cricket/competition.routes');
const cricketplayerRouter = require('./routes/cricket/player.routes');

const adminRouter = require('./routes/shared/admin.routes');

const {
  CompetitionScraper,
} = require('./scripts/football/competition/competition');

const app = express();

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
];

const corsOptions = {
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(morgan('dev'));

connectDB();

app.use('/api/admin', adminRouter);

// require('./jobs/football/standings.job');
require('./jobs/football/matches.job');
require('./jobs/football/liveMatches.job');
require('./jobs/football/lineups.job');
require('./jobs/football/incidents.job');
require('./jobs/football/statistics.job');
require('./jobs/football/tv.job');
require('./jobs/football/highlight.job');

app.use('/api/team', teamRouter);
app.use('/api/competition', competitionRouter);
app.use('/api/match', matchRouter);
app.use('/api/standing', footballStandingRouter);
app.use('/api/lineup', lineupRouter);
app.use('/api/player', playerRouter);
app.use('/api/match-stats', matchStatsRouter);

app.use('/api/rugby/team', rugbyteamRouter);
app.use('/api/rugby/competition', rugbycompetitionRouter);
app.use('/api/rugby/player', rugbyplayerRouter);

app.use('/api/basketball/team', basketballteamRouter);
app.use('/api/basketball/competition', basketballcompetitionRouter);
app.use('/api/basketball/player', basketballplayerRouter);

app.use('/api/cricket/team', cricketteamRouter);
app.use('/api/cricket/competition', cricketcompetitionRouter);
app.use('/api/cricket/player', cricketplayerRouter);

app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message });
});

const PORT = process.env.PORT;

app.listen(PORT, () => {
  console.clear();
  console.log('port is listening on ' + PORT);
});
