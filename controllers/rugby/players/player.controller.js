const RugbyPlayer = require('../../../models/rugby/players/rugbyPlayer.model');

const createPlayer = async (req, res) => {
  try {
    const player = new RugbyPlayer(req.body);
    await player.save();
    res.status(201).json(player);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const createMultiplePlayers = async (req, res) => {
  try {
    const players = await RugbyPlayer.insertMany(req.body);
    res.status(201).json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updatePlayer = async (req, res) => {
  try {
    const { id } = req.params;
    const player = await RugbyPlayer.findOneAndUpdate(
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
    const player = await RugbyPlayer.findOne({ player_id: id });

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
    const players = await RugbyPlayer.find();
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByTeam = async (req, res) => {
  try {
    const { team_id } = req.params;
    const players = await RugbyPlayer.find({ team_id });

    if (players.length === 0) {
      return res.status(404).json({ error: 'No players found for this team' });
    }
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByPosition = async (req, res) => {
  try {
    const { position } = req.params;
    const players = await RugbyPlayer.find({ position });

    if (players.length === 0) {
      return res
        .status(404)
        .json({ error: 'No players found for this position' });
    }
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const players = await RugbyPlayer.find({ country_name: country });

    if (players.length === 0) {
      return res
        .status(404)
        .json({ error: 'No players found from this country' });
    }
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const searchPlayers = async (req, res) => {
  try {
    const { q } = req.query;
    const players = await RugbyPlayer.find({
      $or: [{ name: new RegExp(q, 'i') }, { slug: new RegExp(q, 'i') }],
    });
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deletePlayer = async (req, res) => {
  try {
    const { id } = req.params;
    const player = await RugbyPlayer.findOneAndDelete({ player_id: id });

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
