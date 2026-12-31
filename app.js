require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const healthRouter = require('./routes/shared/health.route');
const teamRouter = require('./routes/football/teams/team.route');
const competitionRouter = require('./routes/football/competitions/competition.route');
const matchRouter = require('./routes/football/events/legacy-match.route');
const eventRouter = require('./routes/football/events/events.routes');
const footballStandingRouter = require('./routes/football/competitions/standings/standing.route');
const footballStatisticsRouter = require('./routes/football/competitions/statistics.route');
const footballHistoryRouter = require('./routes/football/competitions/history.route');
const basketballStandingRouter = require('./routes/basketball/competitions/standings/standing.route');
const basketballEventStatisticsRouter = require('./routes/basketball/events/statistics.route');
const eventHighlightsRouter = require('./routes/football/events/highlights.routes');
const eventTVRouter = require('./routes/football/events/channels.routes');
const eventTopPlayersRouter = require('./routes/football/events/top-player.routes');
const lineupRouter = require('./routes/football/events/lineups.route');
const playerRouter = require('./routes/football/players/player.route');
const matchStatsRouter = require('./routes/football/events/statistics.routes');
const rugbyTeamRouter = require('./routes/rugby/teams/team.routes');
const rugbyCompetitionRouter = require('./routes/rugby/competitions/competition.routes');
const rugbyPlayerRouter = require('./routes/rugby/players/player.routes');
const basketballTeamRouter = require('./routes/basketball/teams/team.routes');
const basketballCompetitionRouter = require('./routes/basketball/competitions/competition.route');
const basketballPlayerRouter = require('./routes/basketball/players/player.routes');
const cricketTeamRouter = require('./routes/cricket/teams/team.routes');
const cricketCompetitionRouter = require('./routes/cricket/competitions/competition.routes');
const cricketPlayerRouter = require('./routes/cricket/players/player.routes');
const adminRouter = require('./routes/shared/admin.routes');
const nsmqSchoolRouter = require('./routes/nsmq/schools/school.routes');
const nsmqSeasonRouter = require('./routes/nsmq/seasons/season.routes');
const nsmqEventRouter = require('./routes/nsmq/events/event.routes');
const nsmqRoundRouter = require('./routes/nsmq/rounds/round.routes');
const nsmqQuestionRouter = require('./routes/nsmq/questions/question.routes');
const nsmqResultRouter = require('./routes/nsmq/results/result.routes');
const requestContext = require('./middleware/requestContext');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false);
app.use(requestContext);
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
  credentials: process.env.CORS_CREDENTIALS === 'true',
  maxAge: 86400,
}));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}
app.use(express.json({ limit: process.env.JSON_BODY_LIMIT || '1mb' }));
app.use(express.urlencoded({ extended: false, limit: process.env.JSON_BODY_LIMIT || '1mb' }));

app.use('/health', healthRouter);
app.use('/api/admin', adminRouter);

// National Science & Maths Quiz domain.
app.use('/api/nsmq/schools', nsmqSchoolRouter);
app.use('/api/nsmq/seasons', nsmqSeasonRouter);
app.use('/api/nsmq/events', nsmqEventRouter);
app.use('/api/nsmq/rounds', nsmqRoundRouter);
app.use('/api/nsmq/questions', nsmqQuestionRouter);
app.use('/api/nsmq/results', nsmqResultRouter);
app.use('/api/team', teamRouter);
app.use('/api/competition/statistics', footballStatisticsRouter);
app.use('/api/competition/history', footballHistoryRouter);
app.use('/api/competition', competitionRouter);
app.use('/api/events', eventRouter);
app.use('/api/match', matchRouter); // Backward-compatible football alias.
app.use('/api/standing', footballStandingRouter);
app.use('/api/events/highlights', eventHighlightsRouter);
app.use('/api/events/channels', eventTVRouter);
app.use('/api/events/tv', eventTVRouter); // Backward-compatible alias.
app.use('/api/events/top-players', eventTopPlayersRouter);
app.use('/api/lineup', lineupRouter);
app.use('/api/player', playerRouter);
app.use('/api/events/statistics', matchStatsRouter);
app.use('/api/match-stats', matchStatsRouter); // Backward-compatible alias.

// Basketball routes are mounted from specific to general so /standings is
// never consumed by the competition identifier route.
app.use('/api/basketball/competitions/standings', basketballStandingRouter);
app.use('/api/basketball/competitions', basketballCompetitionRouter);
app.use('/api/basketball/competition/competitions', basketballCompetitionRouter); // Original nested competition URLs.
app.use('/api/basketball/competition', basketballCompetitionRouter); // Clean legacy alias.
app.use('/api/basketball/standing', basketballStandingRouter); // Backward-compatible alias.
app.use('/api/basketball/events', basketballEventStatisticsRouter);
app.use('/api/basketball/teams', basketballTeamRouter);
app.use('/api/basketball/team', basketballTeamRouter); // Backward-compatible alias.
app.use('/api/basketball/players', basketballPlayerRouter);
app.use('/api/basketball/player', basketballPlayerRouter); // Backward-compatible alias.

app.use('/api/rugby/team', rugbyTeamRouter);
app.use('/api/rugby/competition', rugbyCompetitionRouter);
app.use('/api/rugby/player', rugbyPlayerRouter);
app.use('/api/cricket/team', cricketTeamRouter);
app.use('/api/cricket/competition', cricketCompetitionRouter);
app.use('/api/cricket/player', cricketPlayerRouter);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
