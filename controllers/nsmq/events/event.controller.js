'use strict';
const Event = require('../../../models/nsmq/events/event.model');
const { createResourceController } = require('../shared/resource.controller');
const base = createResourceController(Event, {
  searchable: ['title', 'stage_name', 'region', 'contest_label'],
  filterable: ['season', 'season_year', 'type', 'stage', 'region', 'zone', 'contest_number', 'status'],
  populate: ['season', 'participants.school', 'winner', 'rounds'],
  sort: { scheduled_at: -1, createdAt: -1 }
});
const getLiveEvents = async (req, res) => {
  req.query.status = 'live';
  return base.getAll(req, res);
};
const getUpcomingEvents = async (req, res) => {
  try {
    const now = new Date();
    const docs = await Event.find({ status: 'scheduled', scheduled_at: { $gte: now } })
      .sort({ scheduled_at: 1 }).limit(Math.min(100, Number(req.query.limit) || 25))
      .populate('season participants.school').lean();
    return res.json({ success: true, count: docs.length, data: docs });
  } catch (error) { return res.status(500).json({ success: false, error: error.message }); }
};
const getEventsBySchool = async (req, res) => {
  try {
    const docs = await Event.find({ 'participants.school': req.params.schoolId })
      .sort({ scheduled_at: -1 }).populate('season participants.school winner').lean();
    return res.json({ success: true, count: docs.length, data: docs });
  } catch (error) { return res.status(400).json({ success: false, error: error.message }); }
};
module.exports = { ...base, getLiveEvents, getUpcomingEvents, getEventsBySchool };
