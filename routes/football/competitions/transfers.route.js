const express = require('express');
const router = express.Router();
const transferController = require('../../../controllers/football/competitions/transfers.controller');

router.post('/', transferController.createTransfer);
router.get('/', transferController.getTransfers);
router.get('/:id', transferController.getTransferById);
router.put('/:id', transferController.updateTransfer);
router.delete('/:id', transferController.deleteTransfer);
router.post('/bulk', transferController.bulkCreateTransfers);

module.exports = router;
