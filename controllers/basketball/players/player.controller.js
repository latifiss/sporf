const BasketballPlayer = require('../../models/basketball/players/basketballPlayer.model');

const createPlayer = async (req, res) => {
  try {
    const player = new BasketballPlayer(req.body);
    await player.save();
    res.status(201).json(player);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const createMultiplePlayers = async (req, res) => {
  try {
    const players = await BasketballPlayer.insertMany(req.body);
    res.status(201).json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updatePlayer = async (req, res) => {
  try {
    const { id } = req.params;
    const player = await BasketballPlayer.findOneAndUpdate(
      { player_id: id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }
    res.json(player);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayer = async (req, res) => {
  try {
    const { id } = req.params;
    const player = await BasketballPlayer.findOne({ player_id: id });
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }
    res.json(player);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllPlayers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const players = await BasketballPlayer.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .sort({ name: 1 });
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const players = await BasketballPlayer.find({ team_id: teamId }).sort({
      jersey_number: 1,
    });
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByPosition = async (req, res) => {
  try {
    const { position } = req.params;
    const players = await BasketballPlayer.find({ position }).sort({ name: 1 });
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const players = await BasketballPlayer.find({ country_name: country }).sort(
      { name: 1 }
    );
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const searchPlayers = async (req, res) => {
  try {
    const { query } = req.params;
    const players = await BasketballPlayer.find({
      name: { $regex: query, $options: 'i' },
    }).limit(20);
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deletePlayer = async (req, res) => {
  try {
    const { id } = req.params;
    const player = await BasketballPlayer.findOneAndDelete({ player_id: id });
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }
    res.json({ message: 'Player deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createPlayer,
  createMultiplePlayers,
  updatePlayer,
  getPlayer,
  getAllPlayers,
  getPlayersByTeam,
  getPlayersByPosition,
  getPlayersByCountry,
  searchPlayers,
  deletePlayer,
};
