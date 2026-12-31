'use strict';
const Round = require('../../../models/nsmq/rounds/round.model');
const { createResourceController } = require('../shared/resource.controller');
const base = createResourceController(Round, {
  searchable: ['name', 'code', 'description'],
  filterable: ['event', 'code', 'status'],
  populate: ['event', 'scores.school'],
  sort: { event: 1, sequence: 1 }
});
const getEventRounds = async (req, res) => {
  try {
    const data = await Round.find({ event: req.params.eventId }).sort({ sequence: 1 }).populate('scores.school').lean();
    return res.json({ success: true, count: data.length, data });
  } catch (error) { return res.status(400).json({ success: false, error: error.message }); }
};
module.exports = { ...base, getEventRounds };
