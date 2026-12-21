const Player = require('../../../models/football/players/player.model');

const createPlayer = async (req, res) => {
  try {
    const playerData = req.body;
    if (playerData.nationality && playerData.nationality.name) {
      playerData.country_name = playerData.nationality.name;
    }
    const player = new Player(playerData);
    await player.save();
    res.status(201).json(player);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updatePlayer = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    if (updateData.nationality && updateData.nationality.name) {
      updateData.country_name = updateData.nationality.name;
    }
    const player = await Player.findOneAndUpdate(
      { player_id: id },
      updateData,
      {
        new: true,
        runValidators: true,
      }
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
    const player = await Player.findOne({ player_id: id });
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
    const {
      page = 1,
      limit = 20,
      sortBy = 'name',
      sortOrder = 'asc',
    } = req.query;
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    const players = await Player.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .sort(sort);
    const total = await Player.countDocuments();
    res.json({
      players,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const players = await Player.find({ 'team.id': teamId }).sort({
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
    const players = await Player.find({ position }).sort({ name: 1 });
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const players = await Player.find({
      $or: [{ country_name: country }, { 'nationality.name': country }],
    }).sort({ name: 1 });
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const searchPlayers = async (req, res) => {
  try {
    const { query } = req.params;
    const players = await Player.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { shortName: { $regex: query, $options: 'i' } },
        { slug: { $regex: query, $options: 'i' } },
      ],
    }).limit(20);
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deletePlayer = async (req, res) => {
  try {
    const { id } = req.params;
    const player = await Player.findOneAndDelete({ player_id: id });
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }
    res.json({ message: 'Player deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getPlayersByAttribute = async (req, res) => {
  try {
    const { attribute, minValue } = req.params;
    const players = await Player.find({
      [`attributes.${attribute}`]: { $gte: parseInt(minValue) },
    }).sort({ [`attributes.${attribute}`]: -1 });
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTopPlayersByMarketValue = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const players = await Player.find({
      proposedMarketValue: { $exists: true },
    })
      .sort({ proposedMarketValue: -1 })
      .limit(parseInt(limit));
    res.json(players);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createPlayer,
  updatePlayer,
  getPlayer,
  getAllPlayers,
  getPlayersByTeam,
  getPlayersByPosition,
  getPlayersByCountry,
  searchPlayers,
  deletePlayer,
  getPlayersByAttribute,
  getTopPlayersByMarketValue,
};
