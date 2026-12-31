const BasketballPlayer = require('../../../models/basketball/players/player.model');

const escapeRegex = (value) => value.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
const parsePagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
};

const createPlayer = async (req, res) => {
  try {
    const player = await BasketballPlayer.create(req.body);
    return res.status(201).json({ success: true, data: player });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const createMultiplePlayers = async (req, res) => {
  try {
    if (!Array.isArray(req.body) || !req.body.length) return res.status(400).json({ success: false, error: 'Request body must be a non-empty array' });
    const players = await BasketballPlayer.insertMany(req.body, { ordered: false });
    return res.status(201).json({ success: true, count: players.length, data: players });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const updatePlayer = async (req, res) => {
  try {
    const player = await BasketballPlayer.findOneAndUpdate({ player_id: req.params.id }, req.body, { new: true, runValidators: true });
    if (!player) return res.status(404).json({ success: false, error: 'Player not found' });
    return res.json({ success: true, data: player });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const getPlayer = async (req, res) => {
  try {
    const player = await BasketballPlayer.findOne({ player_id: req.params.id });
    if (!player) return res.status(404).json({ success: false, error: 'Player not found' });
    return res.json({ success: true, data: player });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const getAllPlayers = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};
    if (req.query.teamId) filter.team_id = req.query.teamId;
    if (req.query.country) filter.country_name = new RegExp(escapeRegex(req.query.country), 'i');
    if (req.query.position) filter.position = req.query.position;
    const [players, total] = await Promise.all([
      BasketballPlayer.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
      BasketballPlayer.countDocuments(filter)
    ]);
    return res.json({ success: true, data: players, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
const getPlayersByTeam = async (req, res) => {
  try {
    const players = await BasketballPlayer.find({ team_id: req.params.teamId }).sort({ jersey_number: 1, name: 1 }).lean();
    return res.json({ success: true, count: players.length, data: players });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
const getPlayersByPosition = async (req, res) => {
  try {
    const players = await BasketballPlayer.find({ position: req.params.position }).sort({ name: 1 }).lean();
    return res.json({ success: true, count: players.length, data: players });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
const getPlayersByCountry = async (req, res) => {
  try {
    const players = await BasketballPlayer.find({ country_name: req.params.country }).sort({ name: 1 }).lean();
    return res.json({ success: true, count: players.length, data: players });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
const searchPlayers = async (req, res) => {
  try {
    const players = await BasketballPlayer.find({ name: { $regex: escapeRegex(req.params.query), $options: 'i' } }).sort({ name: 1 }).limit(20).lean();
    return res.json({ success: true, count: players.length, data: players });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const deletePlayer = async (req, res) => {
  try {
    const player = await BasketballPlayer.findOneAndDelete({ player_id: req.params.id });
    if (!player) return res.status(404).json({ success: false, error: 'Player not found' });
    return res.json({ success: true, message: 'Player deleted successfully' });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

module.exports = {
  createPlayer, createMultiplePlayers, updatePlayer, getPlayer, getAllPlayers,
  getPlayersByTeam, getPlayersByPosition, getPlayersByCountry, searchPlayers, deletePlayer
};
