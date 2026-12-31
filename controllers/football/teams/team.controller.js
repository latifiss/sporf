const Team = require('../../../models/football/teams/team.model');

const parseBoolean = (value) => value === true || value === 'true';

const createTeam = async (req, res) => {
  try {
    const team = await Team.create(req.body);
    res.status(201).json(team);
  } catch (error) { res.status(400).json({ error: error.message }); }
};

const createMultipleTeams = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) return res.status(400).json({ error: 'Request body must be an array of teams' });
    const teams = await Team.insertMany(req.body, { ordered: false });
    res.status(201).json(teams);
  } catch (error) { res.status(400).json({ error: error.message }); }
};

const updateTeam = async (req, res) => {
  try {
    const team = await Team.findOneAndUpdate({ team_id: req.params.id }, req.body, { new: true, runValidators: true });
    if (!team) return res.status(404).json({ error: 'Team not found' });
    res.json(team);
  } catch (error) { res.status(400).json({ error: error.message }); }
};

const getSingleTeam = async (req, res) => {
  try {
    const team = await Team.findOne({ team_id: req.params.id });
    if (!team) return res.status(404).json({ error: 'Team not found' });
    res.json(team);
  } catch (error) { res.status(400).json({ error: error.message }); }
};

const getAllTeams = async (req, res) => {
  try {
    const { page = 1, limit = 50, country, competitionId, national, search, sortBy = 'name', sortOrder = 'asc' } = req.query;
    const p = Math.max(1, Number(page) || 1), l = Math.min(100, Math.max(1, Number(limit) || 50));
    const filter = {};
    if (country) filter.country_alpha2 = String(country).toUpperCase();
    if (competitionId) filter['competition.id'] = Number(competitionId);
    if (national !== undefined) filter.isNational = parseBoolean(national);
    if (search) filter.$or = ['name', 'short_name', 'fullName', 'slug'].map((field) => ({ [field]: { $regex: String(search), $options: 'i' } }));
    const allowedSort = ['name', 'country_name', 'team_id'];
    const sort = { [allowedSort.includes(sortBy) ? sortBy : 'name']: sortOrder === 'desc' ? -1 : 1 };
    const [teams, total] = await Promise.all([Team.find(filter).sort(sort).skip((p - 1) * l).limit(l), Team.countDocuments(filter)]);
    res.json({ teams, total, page: p, limit: l, totalPages: Math.ceil(total / l) });
  } catch (error) { res.status(400).json({ error: error.message }); }
};

const getTeamsByCountry = async (req, res) => {
  try {
    const teams = await Team.find({ $or: [{ country_alpha2: String(req.params.country).toUpperCase() }, { country_name: { $regex: '^' + req.params.country + '$', $options: 'i' } }] }).sort({ name: 1 });
    res.json(teams);
  } catch (error) { res.status(400).json({ error: error.message }); }
};

const getTeamByLeague = async (req, res) => {
  try {
    const teams = await Team.find({ $or: [{ 'competition.name': { $regex: req.params.league, $options: 'i' } }, { league_name: { $regex: req.params.league, $options: 'i' } }] }).sort({ name: 1 });
    res.json(teams);
  } catch (error) { res.status(400).json({ error: error.message }); }
};

const searchTeam = async (req, res) => {
  try {
    const query = String(req.params.query || '').trim();
    if (!query) return res.status(400).json({ error: 'Search query is required' });
    const teams = await Team.find({ $or: ['name', 'short_name', 'fullName', 'slug', 'country_name'].map((field) => ({ [field]: { $regex: query, $options: 'i' } })) }).limit(25).sort({ name: 1 });
    res.json(teams);
  } catch (error) { res.status(400).json({ error: error.message }); }
};

module.exports = { createTeam, createMultipleTeams, updateTeam, getSingleTeam, getAllTeams, getTeamsByCountry, getTeamByLeague, searchTeam };
