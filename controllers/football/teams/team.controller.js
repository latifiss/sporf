const Team = require('../../../models/football/teams/team.model');

const createTeam = async (req, res) => {
  try {
    const team = new Team(req.body);
    await team.save();
    res.status(201).json(team);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const createMultipleTeams = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res
        .status(400)
        .json({ error: 'Request body must be an array of teams' });
    }

    const teams = await Team.insertMany(req.body, { ordered: false });
    res.status(201).json(teams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const team = await Team.findByIdAndUpdate(id, req.body, { new: true });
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
    
    const team = await Team.findOne({ team_id: id });
    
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
    const teams = await Team.find({}).select('name team_id short_name -_id');
    res.json(teams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamsByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const teams = await Team.find({ country_name: country });
    res.json(teams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamByLeague = async (req, res) => {
  try {
    const { league } = req.params;
    const teams = await Team.find({ league_name: league });
    res.json(teams);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const searchTeam = async (req, res) => {
  try {
    const { query } = req.params;
    const teams = await Team.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { short_name: { $regex: query, $options: 'i' } },
        { fullName: { $regex: query, $options: 'i' } },
        { slug: { $regex: query, $options: 'i' } },
        { country_name: { $regex: query, $options: 'i' } },
        { league_name: { $regex: query, $options: 'i' } },
      ],
    })
      .limit(20)
      .select('name team_id short_name country_name league_name -_id');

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
  getTeamByLeague,
  searchTeam,
};
