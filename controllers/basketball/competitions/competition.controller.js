const BasketballCompetition = require('../../../models/basketball/competitions/competition.model');

const createCompetition = async (req, res) => {
  try {
    const competition = new BasketballCompetition(req.body);
    await competition.save();
    res.status(201).json(competition);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const createMultipleCompetitions = async (req, res) => {
  try {
    const competitions = await BasketballCompetition.insertMany(req.body);
    res.status(201).json(competitions);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateCompetition = async (req, res) => {
  try {
    const { id } = req.params;
    const competition = await BasketballCompetition.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
      }
    );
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
    const competition = await BasketballCompetition.findById(id);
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
    const competitions = await BasketballCompetition.find({});
    res.json(competitions);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCompetitionsByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const competitions = await BasketballCompetition.find({
      country_name: country,
    });
    res.json(competitions);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCompetitionsBySport = async (req, res) => {
  try {
    const { sport } = req.params;
    const competitions = await BasketballCompetition.find({
      sport_name: sport,
    });
    res.json(competitions);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const searchCompetitions = async (req, res) => {
  try {
    const {
      name,
      country,
      sport,
      season,
      type,
      gender,
      page = 1,
      limit = 20,
      sortBy = 'name',
      sortOrder = 'asc',
    } = req.query;

    const query = {};

    if (name) {
      query.name = { $regex: name, $options: 'i' };
    }

    if (country) {
      query.country_name = { $regex: country, $options: 'i' };
    }

    if (sport) {
      query.sport_name = { $regex: sport, $options: 'i' };
    }

    if (season) {
      query.season = { $regex: season, $options: 'i' };
    }

    if (type) {
      query.type = { $regex: type, $options: 'i' };
    }

    if (gender) {
      query.gender = { $regex: gender, $options: 'i' };
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const competitions = await BasketballCompetition.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await BasketballCompetition.countDocuments(query);

    res.json({
      data: competitions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const searchCompetitionsAdvanced = async (req, res) => {
  try {
    const {
      searchTerm,
      country_code,
      country_id,
      federation,
      is_national,
      has_logo,
      is_cup,
      is_league,
      is_international,
      page = 1,
      limit = 20,
      sortBy = 'name',
      sortOrder = 'asc',
    } = req.query;

    const query = {};

    if (searchTerm) {
      query.$or = [
        { name: { $regex: searchTerm, $options: 'i' } },
        { country_name: { $regex: searchTerm, $options: 'i' } },
        { sport_name: { $regex: searchTerm, $options: 'i' } },
        { season: { $regex: searchTerm, $options: 'i' } },
      ];
    }

    if (country_code) {
      query.country_code = country_code;
    }

    if (country_id) {
      query.country_id = country_id;
    }

    if (federation) {
      query.federation = { $regex: federation, $options: 'i' };
    }

    if (is_national !== undefined) {
      query.is_national = is_national === 'true';
    }

    if (has_logo !== undefined) {
      if (has_logo === 'true') {
        query.logo = { $exists: true, $ne: null };
      } else {
        query.logo = { $exists: false };
      }
    }

    if (is_cup !== undefined) {
      query.is_cup = is_cup === 'true';
    }

    if (is_league !== undefined) {
      query.is_league = is_league === 'true';
    }

    if (is_international !== undefined) {
      query.is_international = is_international === 'true';
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const competitions = await BasketballCompetition.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await BasketballCompetition.countDocuments(query);

    res.json({
      data: competitions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCompetitionStats = async (req, res) => {
  try {
    const stats = await BasketballCompetition.aggregate([
      {
        $group: {
          _id: null,
          totalCompetitions: { $sum: 1 },
          countries: { $addToSet: '$country_name' },
          sports: { $addToSet: '$sport_name' },
          seasons: { $addToSet: '$season' },
        },
      },
      {
        $project: {
          _id: 0,
          totalCompetitions: 1,
          totalCountries: { $size: '$countries' },
          totalSports: { $size: '$sports' },
          totalSeasons: { $size: '$seasons' },
        },
      },
    ]);

    const typeStats = await BasketballCompetition.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    const genderStats = await BasketballCompetition.aggregate([
      {
        $group: {
          _id: '$gender',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    res.json({
      overallStats: stats[0] || {},
      typeStats,
      genderStats,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createCompetition,
  createMultipleCompetitions,
  updateCompetition,
  getSingleCompetition,
  getAllCompetitions,
  getCompetitionsByCountry,
  getCompetitionsBySport,
  searchCompetitions,
  searchCompetitionsAdvanced,
  getCompetitionStats,
};
