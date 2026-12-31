'use strict';
const Result = require('../../../models/nsmq/results/result.model');
const Event = require('../../../models/nsmq/events/event.model');
const Round = require('../../../models/nsmq/rounds/round.model');
const { createResourceController } = require('../shared/resource.controller');
const base = createResourceController(Result, {
  searchable: ['stage', 'type'],
  filterable: ['season_year', 'type', 'stage', 'event'],
  populate: ['event', 'schools.school', 'winner'],
  sort: { season_year: -1, createdAt: -1 }
});
const getEventResult = async (req, res) => {
  try {
    const data = await Result.findOne({ event: req.params.eventId }).populate('event', 'title slug type stage season_year scheduled_at').populate('schools.school').populate('schools.round_breakdown.round').populate('winner').lean();
    if (!data) return res.status(404).json({ success: false, error: 'Result not found for this event' });
    return res.json({ success: true, data });
  } catch (error) { return res.status(400).json({ success: false, error: error.message }); }
};
const getLeaderboard = async (req, res) => {
  try {
    const year = req.query.year ? Number(req.query.year) : undefined;
    const pipeline = [
      { $unwind: '$schools' },
      ...(year ? [{ $match: { season_year: year } }] : []),
      { $group: { _id: '$schools.school', school: { $first: '$schools.school' }, points: { $sum: '$schools.total_points' }, contests: { $sum: 1 }, wins: { $sum: { $cond: [{ $eq: ['$schools.position', 1] }, 1, 0] } } } },
      { $sort: { points: -1, wins: -1, contests: -1 } },
      { $limit: Math.min(100, Number(req.query.limit) || 50) },
      { $lookup: { from: 'nsmq_schools', localField: 'school', foreignField: '_id', as: 'school' } },
      { $unwind: '$school' },
      { $project: { _id: 0, school: 1, points: 1, contests: 1, wins: 1 } }
    ];
    const data = await Result.aggregate(pipeline);
    return res.json({ success: true, data });
  } catch (error) { return res.status(500).json({ success: false, error: error.message }); }
};
const getTopRunnersUp = async (req, res) => {
  try {
    const year = req.query.year ? Number(req.query.year) : undefined;
    const match = { type: 'regional' };
    if (year) match.season_year = year;
    const data = await Result.aggregate([
      { $match: match },
      { $unwind: '$schools' },
      { $match: { 'schools.position': { $gt: 1 } } },
      { $sort: { 'schools.total_points': -1, season_year: -1 } },
      { $lookup: { from: 'nsmq_schools', localField: 'schools.school', foreignField: '_id', as: 'school' } },
      { $unwind: '$school' },
      { $lookup: { from: 'nsmq_events', localField: 'event', foreignField: '_id', as: 'event' } },
      { $unwind: '$event' },
      { $project: { _id: 0, school: 1, points: '$schools.total_points', position: '$schools.position', event: 1, season_year: 1 } },
      { $limit: Math.min(100, Number(req.query.limit) || 50) }
    ]);
    return res.json({ success: true, data });
  } catch (error) { return res.status(500).json({ success: false, error: error.message }); }
};
const finalizeEventResult = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId).populate('participants.school');
    if (!event) return res.status(404).json({ success: false, error: 'Event not found' });
    const rounds = await Round.find({ event: event._id }).sort({ sequence: 1 }).lean();
    const ranked = [...event.participants].sort((a, b) => b.final_score - a.final_score);
    const tie = ranked.length > 1 && ranked[0].final_score === ranked[1].final_score;
    const resultSchools = ranked.map((item, index) => ({
      school: item.school._id, total_points: item.final_score, position: index + 1,
      qualified: !tie && index === 0,
      round_breakdown: rounds.map(round => ({ round: round._id, round_name: round.name, points: round.scores.find(score => String(score.school) === String(item.school._id))?.points || 0 }))
    }));
    const result = await Result.findOneAndUpdate({ event: event._id }, {
      event: event._id, season_year: event.season_year, type: event.type, stage: event.stage_name || event.stage,
      schools: resultSchools, winner: tie ? null : ranked[0]?.school._id || null,
      tie_breaker_required: tie, finalized_at: new Date(), source_url: event.source_url
    }, { upsert: true, new: true, runValidators: true });
    event.status = 'completed';
    event.winner = tie ? null : ranked[0]?.school._id || null;
    ranked.forEach((item, index) => { item.position = index + 1; item.outcome = tie && index < 2 ? 'pending' : index === 0 ? 'winner' : 'eliminated'; });
    await event.save();
    return res.json({ success: true, data: result, tie_breaker_required: tie });
  } catch (error) { return res.status(400).json({ success: false, error: error.message }); }
};
module.exports = { ...base, getEventResult, getLeaderboard, getTopRunnersUp, finalizeEventResult };
