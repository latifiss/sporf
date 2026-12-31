const mongoose = require('mongoose');
const BasketballCompetition = require('../../../models/basketball/competitions/competition.model');

const escapeRegex = (value) => value.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
const pagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
};
const competitionFilter = (id) => {
  let identity;
  if (/^\d+$/.test(String(id))) identity = { competition_id: Number(id) };
  else if (mongoose.isValidObjectId(id)) identity = { _id: id };
  else identity = { slug: id };
  return { ...identity, sport_slug: 'basketball' };
};

// The legacy competitions collection is shared with football. Always scope
// basketball reads and writes so one sport cannot expose or mutate another.
const createCompetition = async (req, res) => {
  try {
    const competition = await BasketballCompetition.create({
      ...req.body, sport_name: 'Basketball', sport_slug: 'basketball'
    });
    return res.status(201).json({ success: true, data: competition });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const createMultipleCompetitions = async (req, res) => {
  try {
    if (!Array.isArray(req.body) || !req.body.length) return res.status(400).json({ success: false, error: 'Request body must be a non-empty array' });
    const documents = req.body.map((item) => ({ ...item, sport_name: 'Basketball', sport_slug: 'basketball' }));
    const competitions = await BasketballCompetition.insertMany(documents, { ordered: false });
    return res.status(201).json({ success: true, count: competitions.length, data: competitions });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const updateCompetition = async (req, res) => {
  try {
    const competition = await BasketballCompetition.findOneAndUpdate(
      competitionFilter(req.params.id),
      { ...req.body, sport_name: 'Basketball', sport_slug: 'basketball' },
      { new: true, runValidators: true }
    );
    if (!competition) return res.status(404).json({ success: false, error: 'Competition not found' });
    return res.json({ success: true, data: competition });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const getSingleCompetition = async (req, res) => {
  try {
    const competition = await BasketballCompetition.findOne(competitionFilter(req.params.id));
    if (!competition) return res.status(404).json({ success: false, error: 'Competition not found' });
    return res.json({ success: true, data: competition });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const getAllCompetitions = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req.query);
    const filter = { sport_slug: 'basketball' };
    if (req.query.country) filter.country_name = new RegExp(escapeRegex(req.query.country), 'i');
    if (req.query.format) filter.format = req.query.format;
    if (req.query.gender) filter.gender = req.query.gender;
    const [competitions, total] = await Promise.all([
      BasketballCompetition.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
      BasketballCompetition.countDocuments(filter)
    ]);
    return res.json({ success: true, data: competitions, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
const getCompetitionsByCountry = async (req, res) => {
  try {
    const competitions = await BasketballCompetition.find({
      sport_slug: 'basketball',
      country_name: new RegExp('^' + escapeRegex(req.params.country) + '$', 'i')
    }).sort({ name: 1 }).lean();
    return res.json({ success: true, count: competitions.length, data: competitions });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const getCompetitionsBySport = async (req, res) => {
  try {
    if (req.params.sport.toLowerCase() !== 'basketball') return res.json({ success: true, count: 0, data: [] });
    const competitions = await BasketballCompetition.find({ sport_slug: 'basketball' }).sort({ name: 1 }).lean();
    return res.json({ success: true, count: competitions.length, data: competitions });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const searchCompetitions = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req.query);
    const filter = { sport_slug: 'basketball' };
    const term = req.query.name || req.query.searchTerm;
    if (term) {
      const expression = new RegExp(escapeRegex(term), 'i');
      filter.$or = [{ name: expression }, { slug: expression }, { country_name: expression }];
    }
    if (req.query.country) filter.country_name = new RegExp(escapeRegex(req.query.country), 'i');
    if (req.query.format || req.query.type) filter.format = req.query.format || req.query.type;
    if (req.query.gender) filter.gender = req.query.gender;
    const [competitions, total] = await Promise.all([
      BasketballCompetition.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
      BasketballCompetition.countDocuments(filter)
    ]);
    return res.json({ success: true, data: competitions, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const searchCompetitionsAdvanced = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req.query);
    const filter = { sport_slug: 'basketball' };
    if (req.query.searchTerm) {
      const expression = new RegExp(escapeRegex(req.query.searchTerm), 'i');
      filter.$or = [{ name: expression }, { slug: expression }, { country_name: expression }];
    }
    if (req.query.country_code) filter.country_alpha2 = req.query.country_code.toUpperCase();
    if (req.query.format) filter.format = req.query.format;
    if (req.query.gender) filter.gender = req.query.gender;
    const [competitions, total] = await Promise.all([
      BasketballCompetition.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
      BasketballCompetition.countDocuments(filter)
    ]);
    return res.json({ success: true, data: competitions, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};
const getCompetitionStats = async (req, res) => {
  try {
    const [summary] = await BasketballCompetition.aggregate([
      { $match: { sport_slug: 'basketball' } },
      { $group: {
        _id: null, totalCompetitions: { $sum: 1 },
        countries: { $addToSet: '$country_name' },
        formats: { $addToSet: '$format' }, genders: { $addToSet: '$gender' }
      } },
      { $project: {
        _id: 0, totalCompetitions: 1,
        totalCountries: { $size: '$countries' },
        totalFormats: { $size: '$formats' }, totalGenders: { $size: '$genders' }
      } }
    ]);
    return res.json({ success: true, data: summary || { totalCompetitions: 0, totalCountries: 0, totalFormats: 0, totalGenders: 0 } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  createCompetition, createMultipleCompetitions, updateCompetition, getSingleCompetition,
  getAllCompetitions, getCompetitionsByCountry, getCompetitionsBySport,
  searchCompetitions, searchCompetitionsAdvanced, getCompetitionStats
};
