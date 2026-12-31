'use strict';
const mongoose = require('mongoose');
const Event = require('../../../models/nsmq/events/event.model');
const Round = require('../../../models/nsmq/rounds/round.model');
const { createResourceController } = require('../shared/resource.controller');
const base = createResourceController(Event, {
  searchable: ['title', 'stage_name', 'region', 'contest_label'],
  filterable: ['season', 'season_year', 'type', 'stage', 'region', 'zone', 'contest_number', 'status'],
  populate: ['season', 'participants.school', 'winner', 'rounds'],
  sort: { scheduled_at: -1, createdAt: -1 }
});
const initializeEventRounds = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    let created = [];
    await session.withTransaction(async () => {
      created = [];
      const event = await Event.findById(req.params.id).session(session);
      if (!event) { const error = new Error('Event not found'); error.status = 404; throw error; }
      const existing = await Round.countDocuments({ event: event._id }).session(session);
      if (existing > 0 || event.rounds.length > 0) { const error = new Error('Rounds have already been initialized for this event'); error.status = 409; throw error; }
      const templates = [
        { code: 'general_questions', name: 'General Questions', sequence: 1, subjects: ['biology', 'chemistry', 'physics', 'mathematics'], description: 'Subject questions covering Biology, Chemistry, Physics and Mathematics.' },
        { code: 'speed_race', name: 'Speed Race', sequence: 2, description: 'Buzzer-led questions shared by the contesting schools.' },
        { code: 'problem_of_the_day', name: 'Problem of the Day', sequence: 3, description: 'A multi-step problem with configurable partial credit.' },
        { code: 'true_false', name: 'True or False', sequence: 4, description: 'True/False statements with pass and penalty rules.' },
        { code: 'riddles', name: 'Riddles', sequence: 5, question_count: 4, description: 'Progressive clues; points depend on the clue at which the answer is found.' }
      ];
      for (const template of templates) {
        const round = new Round({ ...template, event: event._id });
        await round.save({ session });
        created.push(round);
      }
      event.rounds = created.map(round => round._id);
      await event.save({ session });
    });
    return res.status(201).json({ success: true, count: created.length, data: created });
  } catch (error) { return res.status(error.status || 400).json({ success: false, error: error.message }); }
  finally { await session.endSession(); }
};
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
module.exports = { ...base, initializeEventRounds, getLiveEvents, getUpcomingEvents, getEventsBySchool };
