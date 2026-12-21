const Transfer = require('../../../models/football/players/transfers.model');

const createTransfer = async (req, res) => {
  try {
    const transfer = new Transfer(req.body);
    await transfer.save();
    res.status(201).json(transfer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateTransfer = async (req, res) => {
  try {
    const { id } = req.params;
    const transfer = await Transfer.findOneAndUpdate(
      { player_id: id },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!transfer) {
      return res.status(404).json({ error: 'Transfer history not found' });
    }
    res.json(transfer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTransferByPlayerId = async (req, res) => {
  try {
    const { playerId } = req.params;
    const transfer = await Transfer.findOne({ player_id: playerId });
    if (!transfer) {
      return res.status(404).json({ error: 'Transfer history not found' });
    }
    res.json(transfer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllTransfers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const transfers = await Transfer.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .sort({ 'transferHistory.transferDateTimestamp': -1 });
    const total = await Transfer.countDocuments();
    res.json({
      transfers,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTransfersByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const transfers = await Transfer.find({
      $or: [
        { 'transferHistory.transferFrom.id': teamId },
        { 'transferHistory.transferTo.id': teamId },
      ],
    });
    res.json(transfers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTransfersByYear = async (req, res) => {
  try {
    const { year } = req.params;
    const startTimestamp = new Date(`${year}-01-01`).getTime() / 1000;
    const endTimestamp = new Date(`${year}-12-31`).getTime() / 1000;

    const transfers = await Transfer.find({
      'transferHistory.transferDateTimestamp': {
        $gte: startTimestamp,
        $lte: endTimestamp,
      },
    });
    res.json(transfers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTransferSummary = async (req, res) => {
  try {
    const { playerId } = req.params;
    const transfer = await Transfer.findOne({ player_id: playerId });
    if (!transfer) {
      return res.status(404).json({ error: 'Transfer history not found' });
    }

    const summary = {
      totalTransfers: transfer.transferHistory.length,
      totalFees: 0,
      highestFee: 0,
      mostFrequentFrom: {},
      mostFrequentTo: {},
      transfersByType: {},
      transfersByYear: {},
    };

    const fromCounts = {};
    const toCounts = {};
    const typeCounts = {};
    const yearCounts = {};

    transfer.transferHistory.forEach((transfer) => {
      summary.totalFees += transfer.transferFee || 0;
      if (transfer.transferFee > summary.highestFee) {
        summary.highestFee = transfer.transferFee;
      }

      const fromTeam = transfer.transferFrom.name;
      const toTeam = transfer.transferTo.name;
      const transferType = transfer.type;
      const year = new Date(
        transfer.transferDateTimestamp * 1000
      ).getFullYear();

      fromCounts[fromTeam] = (fromCounts[fromTeam] || 0) + 1;
      toCounts[toTeam] = (toCounts[toTeam] || 0) + 1;
      typeCounts[transferType] = (typeCounts[transferType] || 0) + 1;
      yearCounts[year] = (yearCounts[year] || 0) + 1;
    });

    summary.mostFrequentFrom = Object.keys(fromCounts).reduce((a, b) =>
      fromCounts[a] > fromCounts[b] ? a : b
    );
    summary.mostFrequentTo = Object.keys(toCounts).reduce((a, b) =>
      toCounts[a] > toCounts[b] ? a : b
    );
    summary.transfersByType = typeCounts;
    summary.transfersByYear = yearCounts;

    res.json(summary);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteTransfer = async (req, res) => {
  try {
    const { id } = req.params;
    const transfer = await Transfer.findOneAndDelete({ player_id: id });
    if (!transfer) {
      return res.status(404).json({ error: 'Transfer history not found' });
    }
    res.json({ message: 'Transfer history deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createTransfer,
  updateTransfer,
  getTransferByPlayerId,
  getAllTransfers,
  getTransfersByTeam,
  getTransfersByYear,
  getTransferSummary,
  deleteTransfer,
};
