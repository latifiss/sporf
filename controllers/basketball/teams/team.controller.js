const mongoose = require('mongoose');
const BasketballTeam = require('../../../models/basketball/teams/team.model');

const teamFilter = (id) => mongoose.isValidObjectId(id)
  ? { _id: id }
  : { team_id: id };

const createTeam = async (req, res) => {
  try {
    const team = await BasketballTeam.create(req.body);
    return res.status(201).json({ success: true, data: team });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const createMultipleTeams = async (req, res) => {
  try {
    if (!Array.isArray(req.body) || !req.body.length) return res.status(400).json({ success: false, error: 'Request body must be a non-empty array' });
    const teams = await BasketballTeam.insertMany(req.body, { ordered: false });
    return res.status(201).json({ success: true, count: teams.length, data: teams });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const updateTeam = async (req, res) => {
  try {
    const team = await BasketballTeam.findOneAndUpdate(teamFilter(req.params.id), req.body, { new: true, runValidators: true });
    if (!team) return res.status(404).json({ success: false, error: 'Team not found' });
    return res.json({ success: true, data: team });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const getSingleTeam = async (req, res) => {
  try {
    const team = await BasketballTeam.findOne(teamFilter(req.params.id));
    if (!team) return res.status(404).json({ success: false, error: 'Team not found' });
    return res.json({ success: true, data: team });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const getAllTeams = async (req, res) => {
  try {
    const { page = 1, limit = 50, country, leagueId } = req.query;
    const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 50));
    const filter = {};
    if (country) filter.country_name = country;
    if (leagueId) filter.league_id = leagueId;
    const [teams, total] = await Promise.all([
      BasketballTeam.find(filter).sort({ name: 1 }).skip((safePage - 1) * safeLimit).limit(safeLimit).lean(),
      BasketballTeam.countDocuments(filter)
    ]);
    return res.json({ success: true, data: teams, pagination: { page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
const getTeamsByCountry = async (req, res) => {
  try {
    const teams = await BasketballTeam.find({ country_name: req.params.country }).sort({ name: 1 }).lean();
    return res.json({ success: true, count: teams.length, data: teams });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
const getTeamsByLeague = async (req, res) => {
  try {
    const teams = await BasketballTeam.find({ league_name: req.params.league }).sort({ name: 1 }).lean();
    return res.json({ success: true, count: teams.length, data: teams });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { createTeam, createMultipleTeams, updateTeam, getSingleTeam, getAllTeams, getTeamsByCountry, getTeamsByLeague };
