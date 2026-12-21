const National = require('../../../models/football/players/national-team.model');

const createNational = async (req, res) => {
  try {
    const national = new National(req.body);
    await national.save();
    res.status(201).json(national);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateNational = async (req, res) => {
  try {
    const { id } = req.params;
    const national = await National.findOneAndUpdate(
      { player_id: id },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!national) {
      return res.status(404).json({ error: 'National stats not found' });
    }
    res.json(national);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getNationalByPlayerId = async (req, res) => {
  try {
    const { playerId } = req.params;
    const national = await National.findOne({ player_id: playerId });
    if (!national) {
      return res.status(404).json({ error: 'National stats not found' });
    }
    res.json(national);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllNationals = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      sortBy = 'matches_total',
      sortOrder = 'desc',
    } = req.query;
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    const nationals = await National.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .sort(sort);
    const total = await National.countDocuments();
    res.json({
      nationals,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTopScorers = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const scorers = await National.find()
      .sort({ goals: -1 })
      .limit(parseInt(limit));
    res.json(scorers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMostCapped = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const capped = await National.find()
      .sort({ matches_total: -1 })
      .limit(parseInt(limit));
    res.json(capped);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteNational = async (req, res) => {
  try {
    const { id } = req.params;
    const national = await National.findOneAndDelete({ player_id: id });
    if (!national) {
      return res.status(404).json({ error: 'National stats not found' });
    }
    res.json({ message: 'National stats deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createNational,
  updateNational,
  getNationalByPlayerId,
  getAllNationals,
  getTopScorers,
  getMostCapped,
  deleteNational,
};
