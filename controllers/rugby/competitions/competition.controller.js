const RugbyCompetition = require('../../../models/rugby/competitions/rugbyCompetition.model');

exports.createCompetition = async (req, res) => {
  try {
    const competition = await RugbyCompetition.create(req.body);
    res.status(201).json({
      status: 'success',
      data: competition,
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message,
    });
  }
};

exports.createMultipleCompetitions = async (req, res) => {
  try {
    const competitions = await RugbyCompetition.insertMany(req.body);
    res.status(201).json({
      status: 'success',
      count: competitions.length,
      data: competitions,
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message,
    });
  }
};

exports.updateCompetition = async (req, res) => {
  try {
    const competition = await RugbyCompetition.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!competition) {
      return res.status(404).json({
        status: 'fail',
        message: 'Competition not found',
      });
    }
    res.json({
      status: 'success',
      data: competition,
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message,
    });
  }
};

exports.getSingleCompetition = async (req, res) => {
  try {
    const competition = await RugbyCompetition.findById(req.params.id);
    if (!competition) {
      return res.status(404).json({
        status: 'fail',
        message: 'Competition not found',
      });
    }
    res.json({
      status: 'success',
      data: competition,
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message,
    });
  }
};

exports.getAllCompetitions = async (req, res) => {
  try {
    const competitions = await RugbyCompetition.find();
    res.json({
      status: 'success',
      results: competitions.length,
      data: competitions,
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message,
    });
  }
};

exports.getCompetitionsByCountry = async (req, res) => {
  try {
    const competitions = await RugbyCompetition.find({
      country_name: req.params.country,
    });
    res.json({
      status: 'success',
      results: competitions.length,
      data: competitions,
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message,
    });
  }
};

exports.getCompetitionsBySport = async (req, res) => {
  try {
    const competitions = await RugbyCompetition.find({
      sport_slug: req.params.sport,
    });
    res.json({
      status: 'success',
      results: competitions.length,
      data: competitions,
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message,
    });
  }
};
