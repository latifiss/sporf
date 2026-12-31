const FootballStanding = require('../../../../models/football/competitions/standings/standing.model');

const createStanding = async (req, res) => {
  try { const item = await FootballStanding.create(req.body); return res.status(201).json(item); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const updateStanding = async (req, res) => {
  try { const item = await FootballStanding.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!item) return res.status(404).json({ error: 'Standing not found' }); return res.json(item); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const getSingleStanding = async (req, res) => {
  try { const item = await FootballStanding.findById(req.params.id); if (!item) return res.status(404).json({ error: 'Standing not found' }); return res.json(item); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const getAllStandings = async (req, res) => {
  try { const filter = {}; for (const key of ['competition_id', 'season', 'season_id', 'phase_type', 'group_id', 'group_name', 'type']) if (req.query[key] !== undefined) filter[key] = key === 'competition_id' ? Number(req.query[key]) : req.query[key]; const items = await FootballStanding.find(filter).sort({ table_order: 1, createdAt: -1 }); return res.json({ count: items.length, data: items }); }
  catch (error) { return res.status(500).json({ error: error.message }); }
};
const getStandingsByCompetition = async (req, res) => {
  try { const items = await FootballStanding.find({ competition_id: Number(req.params.competitionId) }).sort({ season: -1, table_order: 1 }); return res.json({ count: items.length, data: items }); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const getStandingsByCompetitionAndSeason = async (req, res) => {
  try { const items = await FootballStanding.find({ competition_id: Number(req.params.competitionId), season: req.params.season }).sort({ table_order: 1 }); return res.json({ count: items.length, data: items }); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const getStandingsByType = async (req, res) => {
  try { const filter = { competition_id: Number(req.params.competitionId), season: req.params.season, type: req.params.type }; for (const key of ['phase_type', 'group_id', 'stage_id']) if (req.query[key]) filter[key] = req.query[key]; const items = await FootballStanding.find(filter).sort({ table_order: 1 }); if (!items.length) return res.status(404).json({ error: 'Standings not found' }); return res.json({ count: items.length, data: items }); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const getTeamStanding = async (req, res) => {
  try { const items = await FootballStanding.find({ competition_id: Number(req.params.competitionId), season: req.params.season, 'rows.team_id': req.params.teamId }); if (!items.length) return res.status(404).json({ error: 'Team standing not found' }); return res.json(items.map(item => ({ competition: item.competition_name, season: item.season, phase_type: item.phase_type, group_name: item.group_name, type: item.type, standing: item.rows.find(row => String(row.team_id) === String(req.params.teamId)) }))); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
const deleteStanding = async (req, res) => {
  try { const item = await FootballStanding.findByIdAndDelete(req.params.id); if (!item) return res.status(404).json({ error: 'Standing not found' }); return res.json({ success: true }); }
  catch (error) { return res.status(400).json({ error: error.message }); }
};
module.exports = { createStanding, updateStanding, getSingleStanding, getAllStandings, getStandingsByCompetition, getStandingsByCompetitionAndSeason, getStandingsByType, getTeamStanding, deleteStanding };
