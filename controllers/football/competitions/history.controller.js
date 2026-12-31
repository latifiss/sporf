const CompetitionHistory = require('../../../models/football/competitions/history.model');

const createOrUpdateHistory = async (req, res) => {
  try {
    const body = req.body;
    if (!body.competition_id || !body.competition_name || !body.season || !body.year || !body.winner?.team_name || !body.runner_up?.team_name) return res.status(400).json({ error: 'competition_id, competition_name, season, year, winner.team_name and runner_up.team_name are required' });
    const item = await CompetitionHistory.findOneAndUpdate({ competition_id: body.competition_id, season: body.season }, { $set: body }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true });
    return res.json({ success: true, data: item });
  } catch (error) { return res.status(400).json({ error: error.message }); }
};
const getHistory = async (req, res) => {
  try {
    const filter = {};
    if (req.query.competition_id) filter.competition_id = Number(req.query.competition_id);
    if (req.query.year) filter.year = Number(req.query.year);
    if (req.query.season) filter.season = req.query.season;
    const items = await CompetitionHistory.find(filter).sort({ year: -1, season: -1 });
    return res.json({ count: items.length, data: items });
  } catch (error) { return res.status(500).json({ error: error.message }); }
};
const getCompetitionHistory = async (req, res) => {
  try { const items = await CompetitionHistory.find({ competition_id: Number(req.params.competitionId) }).sort({ year: -1 }); return res.json({ count: items.length, data: items }); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const getHistoryByYear = async (req, res) => {
  try { const item = await CompetitionHistory.findOne({ competition_id: Number(req.params.competitionId), year: Number(req.params.year) }); if (!item) return res.status(404).json({ error: 'Competition history not found' }); return res.json(item); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const getHistoryBySeason = async (req, res) => {
  try { const item = await CompetitionHistory.findOne({ competition_id: Number(req.params.competitionId), season: req.params.season }); if (!item) return res.status(404).json({ error: 'Competition history not found' }); return res.json(item); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const deleteHistory = async (req, res) => {
  try { const item = await CompetitionHistory.findByIdAndDelete(req.params.id); if (!item) return res.status(404).json({ error: 'History record not found' }); return res.json({ success: true }); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
module.exports = { createOrUpdateHistory, getHistory, getCompetitionHistory, getHistoryByYear, getHistoryBySeason, deleteHistory };
