require('dotenv').config();

const http = require('http');
const app = require('./app');
const { connectDB, mongoose } = require('./db');

const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';
const SHUTDOWN_TIMEOUT_MS = Number(process.env.SHUTDOWN_TIMEOUT_MS) || 10000;

let server;
let shuttingDown = false;

function startBackgroundJobs() {
  // Job modules register their schedules on import. They are intentionally
  // loaded only after MongoDB is ready, never as an app-import side effect.
  require('./jobs/football/matches.job');
  require('./jobs/football/liveMatches.job');
  require('./jobs/football/lineups.job');
  require('./jobs/football/incidents.job');
  require('./jobs/football/statistics.job');
  require('./jobs/football/tv.job');
  require('./jobs/football/highlight.job');
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(JSON.stringify({ level: 'info', event: 'shutdown_started', signal }));

  const forceExit = setTimeout(() => {
    console.error('Graceful shutdown timed out; forcing process exit.');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  forceExit.unref();

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  try {
    await mongoose.connection.close();
  } catch (error) {
    console.error('MongoDB shutdown error:', error.message);
  }

  clearTimeout(forceExit);
  process.exit(0);
}

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required');
  }

  await connectDB();
  startBackgroundJobs();

  server = http.createServer(app);
  server.listen(PORT, HOST, () => {
    console.info(JSON.stringify({
      level: 'info',
      event: 'server_started',
      host: HOST,
      port: PORT,
      environment: process.env.NODE_ENV || 'development',
    }));
  });

  server.on('error', (error) => {
    console.error('HTTP server error:', error);
    process.exitCode = 1;
  });
}

process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
  shutdown('unhandledRejection');
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  shutdown('uncaughtException');
});

if (require.main === module) {
  start().catch((error) => {
    console.error('Application startup failed:', error);
    process.exit(1);
  });
}

module.exports = { start, shutdown };
