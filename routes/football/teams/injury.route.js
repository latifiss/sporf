const express = require('express');
const router = express.Router();
const {
  createInjury,
  updateInjury,
  getInjuriesByTeamId,
  getAllInjuries,
  getActiveInjuries,
  getInjuriesByType,
  getInjurySummary,
  getInjuredPlayers,
  deleteInjury,
} = require('../../../controllers/football/teams/injury.controller');

router.post('/', createInjury);
router.put('/:id', updateInjury);
router.delete('/:id', deleteInjury);
router.get('/team/:teamId', getInjuriesByTeamId);
router.get('/', getAllInjuries);
router.get('/active/:teamId', getActiveInjuries);
router.get('/type/:teamId/:type', getInjuriesByType);
router.get('/summary/:teamId', getInjurySummary);
router.get('/players/:teamId', getInjuredPlayers);

module.exports = router;
