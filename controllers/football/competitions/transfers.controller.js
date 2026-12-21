const Transfer = require('../../../models/football/competitions/transfers.model');

exports.createTransfer = async (req, res) => {
  try {
    const transfer = new Transfer({
      ...req.body,
      competition_id: req.body.competition_id,
    });
    await transfer.save();
    res.status(201).json({ success: true, data: transfer });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getTransfers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const transfers = await Transfer.find({
      competition_id: req.query.competition_id,
    })
      .skip(skip)
      .limit(limit)
      .sort({ transferDateTimestamp: -1 });

    const total = await Transfer.countDocuments({
      competition_id: req.query.competition_id,
    });

    res.status(200).json({
      success: true,
      data: transfers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getTransferById = async (req, res) => {
  try {
    const transfer = await Transfer.findById(req.params.id);
    if (!transfer) {
      return res
        .status(404)
        .json({ success: false, error: 'Transfer not found' });
    }
    res.status(200).json({ success: true, data: transfer });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.updateTransfer = async (req, res) => {
  try {
    const transfer = await Transfer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!transfer) {
      return res
        .status(404)
        .json({ success: false, error: 'Transfer not found' });
    }
    res.status(200).json({ success: true, data: transfer });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.deleteTransfer = async (req, res) => {
  try {
    const transfer = await Transfer.findByIdAndDelete(req.params.id);
    if (!transfer) {
      return res
        .status(404)
        .json({ success: false, error: 'Transfer not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.bulkCreateTransfers = async (req, res) => {
  try {
    const { transfers, competition_id } = req.body;

    if (!Array.isArray(transfers) || !competition_id) {
      return res.status(400).json({
        success: false,
        error: 'Transfers array and competition_id are required',
      });
    }

    const transfersWithCompetition = transfers.map((transfer) => ({
      ...transfer,
      competition_id,
    }));

    const createdTransfers = await Transfer.insertMany(
      transfersWithCompetition
    );

    res.status(201).json({
      success: true,
      count: createdTransfers.length,
      data: createdTransfers,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
