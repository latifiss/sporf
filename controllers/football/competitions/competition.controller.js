const Competition = require('../../../models/football/competitions/competition.model');

const createCompetition = async (req, res) => {
  try {
    const competition = new Competition(req.body);
    await competition.save();
    res.status(201).json(competition);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateCompetition = async (req, res) => {
  try {
    const { id } = req.params;
    const competition = await Competition.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!competition) {
      return res.status(404).json({ error: 'Competition not found' });
    }
    res.json(competition);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getSingleCompetition = async (req, res) => {
  try {
    const { id } = req.params;
    
    const competition = await Competition.findOne({ competition_id: id });
    
    if (!competition) {
      return res.status(404).json({ error: 'Competition not found' });
    }
    
    res.json(competition);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllCompetitions = async (req, res) => {
  try {
    const competitions = await Competition.find({});
    res.json(competitions);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCompetitionsByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const competitions = await Competition.find({ country_name: country });
    res.json(competitions);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCompetitionsBySport = async (req, res) => {
  try {
    const { sport } = req.params;
    const competitions = await Competition.find({ sport_name: sport });
    res.json(competitions);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const searchCompetition = async (req, res) => {
  try {
    const { query } = req.params;
    const competitions = await Competition.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { full_name: { $regex: query, $options: 'i' } },
        { country_name: { $regex: query, $options: 'i' } },
        { league_type: { $regex: query, $options: 'i' } },
      ],
    }).limit(20);
    res.json(competitions);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createCompetition,
  updateCompetition,
  getSingleCompetition,
  getAllCompetitions,
  getCompetitionsByCountry,
  getCompetitionsBySport,
  searchCompetition,
};
