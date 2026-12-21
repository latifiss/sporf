'use strict';

const express = require('express');
const router = express.Router();
const controller = require('../../../../controllers/basketball/competitions/standings/standing.controller');

router.post('/', controller.createStanding);
router.put('/:id', controller.updateStanding);
router.get('/', controller.getAllStandings);
router.get('/:id', controller.getStandingById);
router.get('/stage/:stageId', controller.getStandingsByStage);
router.get('/group/:groupId', controller.getStandingsByGroup);
router.get('/team/:teamId', controller.getStandingsByTeam);
router.delete('/:id', controller.deleteStanding);
router.post('/upsert', controller.upsertStanding);

module.exports = router;
