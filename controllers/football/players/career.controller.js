const Career = require('../../../models/football/players/career.model');

const createCareer = async (req, res) => {
  try {
    const career = new Career(req.body);
    await career.save();
    res.status(201).json(career);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateCareer = async (req, res) => {
  try {
    const { id } = req.params;
    const career = await Career.findOneAndUpdate({ player_id: id }, req.body, {
      new: true,
      runValidators: true,
    });
    if (!career) {
      return res.status(404).json({ error: 'Career not found' });
    }
    res.json(career);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCareerByPlayerId = async (req, res) => {
  try {
    const { playerId } = req.params;
    const career = await Career.findOne({ player_id: playerId });
    if (!career) {
      return res.status(404).json({ error: 'Career not found' });
    }
    res.json(career);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllCareers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const careers = await Career.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    const total = await Career.countDocuments();
    res.json({
      careers,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCareersByTeam = async (req, res) => {
  try {
    const { teamName } = req.params;
    const careers = await Career.find({
      'data.team_name': teamName,
    });
    res.json(careers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCareersByYear = async (req, res) => {
  try {
    const { year } = req.params;
    const careers = await Career.find({
      'data.year': year,
    });
    res.json(careers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCareerStatsSummary = async (req, res) => {
  try {
    const { playerId } = req.params;
    const career = await Career.findOne({ player_id: playerId });
    if (!career) {
      return res.status(404).json({ error: 'Career not found' });
    }

    const stats = {
      totalGames: 0,
      totalMinutes: 0,
      totalGoals: 0,
      totalAssists: 0,
      totalYellowCards: 0,
      totalRedCards: 0,
      teams: [],
      competitions: [],
      seasons: [],
    };

    career.data.forEach((season) => {
      stats.totalGames += parseInt(season.games_played) || 0;
      stats.totalMinutes += parseInt(season.minutes_played) || 0;
      stats.totalGoals += parseInt(season.goals) || 0;
      stats.totalAssists += parseInt(season.assists) || 0;
      stats.totalYellowCards += parseInt(season.yellow_cards) || 0;
      stats.totalRedCards += parseInt(season.red_cards) || 0;

      if (!stats.teams.includes(season.team_name)) {
        stats.teams.push(season.team_name);
      }

      if (!stats.seasons.includes(season.year)) {
        stats.seasons.push(season.year);
      }

      season.competitions.forEach((comp) => {
        if (!stats.competitions.includes(comp.name)) {
          stats.competitions.push(comp.name);
        }
      });
    });

    res.json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteCareer = async (req, res) => {
  try {
    const { id } = req.params;
    const career = await Career.findOneAndDelete({ player_id: id });
    if (!career) {
      return res.status(404).json({ error: 'Career not found' });
    }
    res.json({ message: 'Career deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createCareer,
  updateCareer,
  getCareerByPlayerId,
  getAllCareers,
  getCareersByTeam,
  getCareersByYear,
  getCareerStatsSummary,
  deleteCareer,
};
