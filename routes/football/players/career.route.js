const express = require('express');
const router = express.Router();
const career = require('../../../controllers/football/players/career.controller');

router.post('/', career.createCareer);
router.get('/', career.getAllCareers);
router.get('/team/:teamName', career.getCareersByTeam);
router.get('/year/:year', career.getCareersByYear);
router.get('/season/:season', career.getCareersBySeason);
router.get('/stats/:playerId', career.getCareerStatsSummary);
router.get('/player/:playerId/year/:year', career.getCareerByPlayerYear);
router.get('/player/:playerId/team/:teamName', career.getCareerByPlayerTeam);
router.get('/player/:playerId/season/:season', career.getCareerByPlayerSeason);
router.get('/player/:playerId', career.getCareerByPlayerId);
router.put('/:id', career.updateCareer);
router.delete('/:id', career.deleteCareer);

module.exports = router;
