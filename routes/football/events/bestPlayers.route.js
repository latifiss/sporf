const express = require('express');
const router = express.Router();
const bestPlayerController = require('../../../controllers/football/events/bestPlayers.controller');

/**
 * @route   GET /api/football/best-players/match/:match_id
 * @desc    Get best players by match ID
 * @access  Public
 */
router.get('/match/:match_id', bestPlayerController.getBestPlayersByMatchId);

/**
 * @route   POST /api/football/best-players/batch
 * @desc    Get best players for multiple matches
 * @access  Public
 */
router.post('/batch', bestPlayerController.getBestPlayersByMatchIds);

/**
 * @route   POST /api/football/best-players
 * @desc    Create or update best players (upsert by match_id)
 * @access  Private (add authentication middleware if needed)
 */
router.post('/', bestPlayerController.upsertBestPlayers);

/**
 * @route   POST /api/football/best-players/create
 * @desc    Create best players (only if doesn't exist)
 * @access  Private
 */
router.post('/create', bestPlayerController.createBestPlayers);

/**
 * @route   PUT /api/football/best-players/match/:match_id
 * @desc    Update best players by match ID
 * @access  Private
 */
router.put('/match/:match_id', bestPlayerController.updateBestPlayers);

/**
 * @route   DELETE /api/football/best-players/match/:match_id
 * @desc    Delete best players by match ID
 * @access  Private
 */
router.delete('/match/:match_id', bestPlayerController.deleteBestPlayers);

/**
 * @route   GET /api/football/best-players/top-performers
 * @desc    Get top performers across all matches
 * @access  Public
 */
router.get('/top-performers', bestPlayerController.getTopPerformers);

/**
 * @route   GET /api/football/best-players/player/:player_id
 * @desc    Get all performances for a specific player
 * @access  Public
 */
router.get('/player/:player_id', bestPlayerController.getPlayerPerformances);

/**
 * @route   POST /api/football/best-players/bulk
 * @desc    Bulk create/update best players
 * @access  Private
 */
router.post('/bulk', bestPlayerController.bulkUpsertBestPlayers);

module.exports = router;
