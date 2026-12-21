const express = require('express');
const router = express.Router();
const {
  createTransfer,
  updateTransfer,
  getTransferByPlayerId,
  getAllTransfers,
  getTransfersByTeam,
  getTransfersByYear,
  getTransferSummary,
  deleteTransfer,
} = require('../../../controllers/football/players/transfer.controller');

router.post('/', createTransfer);
router.put('/:id', updateTransfer);
router.delete('/:id', deleteTransfer);
router.get('/player/:playerId', getTransferByPlayerId);
router.get('/', getAllTransfers);
router.get('/team/:teamId', getTransfersByTeam);
router.get('/year/:year', getTransfersByYear);
router.get('/summary/:playerId', getTransferSummary);

module.exports = router;
