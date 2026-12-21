const BasketballTeam = require('../../../models/basketball/teams/basketballTeam.model');

const createTeam = async (req, res) => {
  try {
    const team = new BasketballTeam(req.body);
    await team.save();
    res.status(201).json(team);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const createMultipleTeams = async (req, res) => {
  try {
    const teams = await BasketballTeam.insertMany(req.body);
    res.status(201).json(teams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const team = await BasketballTeam.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }
    res.json(team);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getSingleTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const team = await BasketballTeam.findById(id);
    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }
    res.json(team);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllTeams = async (req, res) => {
  try {
    const teams = await BasketballTeam.find({});
    res.json(teams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamsByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const teams = await BasketballTeam.find({ country_name: country });
    res.json(teams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamsByLeague = async (req, res) => {
  try {
    const { league } = req.params;
    const teams = await BasketballTeam.find({ league_name: league });
    res.json(teams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createTeam,
  createMultipleTeams,
  updateTeam,
  getSingleTeam,
  getAllTeams,
  getTeamsByCountry,
  getTeamsByLeague,
};
