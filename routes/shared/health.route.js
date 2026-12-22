const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

router.get('/live', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.get('/ready', (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;
  const status = databaseReady ? 200 : 503;

  res.status(status).json({
    success: databaseReady,
    status: databaseReady ? 'ready' : 'not_ready',
    dependencies: {
      mongodb: databaseReady ? 'connected' : 'disconnected',
    },
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
