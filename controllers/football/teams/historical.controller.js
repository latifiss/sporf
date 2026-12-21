const Historical = require('../../../models/football/teams/historical.model');

const createHistorical = async (req, res) => {
  try {
    const historical = new Historical(req.body);
    await historical.save();
    res.status(201).json(historical);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateHistorical = async (req, res) => {
  try {
    const { id } = req.params;
    const historical = await Historical.findOneAndUpdate(
      { team_id: id },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!historical) {
      return res.status(404).json({ error: 'Historical data not found' });
    }
    res.json(historical);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getHistoricalByTeamId = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { year, competition, type } = req.query;

    const historical = await Historical.findOne({ team_id: teamId });
    if (!historical) {
      return res.status(404).json({ error: 'Historical data not found' });
    }

    let filteredData = historical.data;

    if (year) {
      filteredData = filteredData.filter((item) => item.year === year);
    }

    if (competition) {
      filteredData = filteredData
        .map((item) => ({
          ...item.toObject(),
          historical: item.historical.filter((entry) =>
            entry.competition_name
              .toLowerCase()
              .includes(competition.toLowerCase())
          ),
        }))
        .filter((item) => item.historical.length > 0);
    }

    if (type) {
      filteredData = filteredData
        .map((item) => ({
          ...item.toObject(),
          historical: item.historical.filter(
            (entry) => entry.competition_type === type
          ),
        }))
        .filter((item) => item.historical.length > 0);
    }

    res.json(filteredData);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllHistorical = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const historicals = await Historical.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    const total = await Historical.countDocuments();
    res.json({
      historicals,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getHistoricalSummary = async (req, res) => {
  try {
    const { teamId } = req.params;
    const historical = await Historical.findOne({ team_id: teamId });
    if (!historical) {
      return res.status(404).json({ error: 'Historical data not found' });
    }

    const summary = {
      totalYears: historical.data.length,
      totalEntries: 0,
      championships: [],
      runnersUp: [],
      competitions: new Set(),
      competitionTypes: new Set(),
      bestAchievements: {},
      timeline: [],
    };

    historical.data.forEach((yearData) => {
      yearData.historical.forEach((entry) => {
        summary.totalEntries++;
        summary.competitions.add(entry.competition_name);
        summary.competitionTypes.add(entry.competition_type);

        if (entry.title.toLowerCase().includes('champion')) {
          summary.championships.push({
            year: yearData.year,
            season: entry.season_year,
            competition: entry.competition_name,
          });
        }

        if (
          entry.title.toLowerCase().includes('runner') ||
          entry.title.toLowerCase().includes('final')
        ) {
          summary.runnersUp.push({
            year: yearData.year,
            season: entry.season_year,
            competition: entry.competition_name,
            achievement: entry.title,
          });
        }

        if (!summary.bestAchievements[entry.competition_name]) {
          summary.bestAchievements[entry.competition_name] = {
            bestPosition: entry.title,
            year: yearData.year,
            season: entry.season_year,
          };
        }
      });

      summary.timeline.push({
        year: yearData.year,
        competitions: yearData.historical.map((entry) => ({
          name: entry.competition_name,
          achievement: entry.title,
        })),
      });
    });

    summary.competitions = Array.from(summary.competitions);
    summary.competitionTypes = Array.from(summary.competitionTypes);

    summary.championships.sort((a, b) => parseInt(b.year) - parseInt(a.year));
    summary.runnersUp.sort((a, b) => parseInt(b.year) - parseInt(a.year));
    summary.timeline.sort((a, b) => parseInt(b.year) - parseInt(a.year));

    res.json(summary);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getHistoricalByCompetition = async (req, res) => {
  try {
    const { teamId, competitionName } = req.params;
    const historical = await Historical.findOne({ team_id: teamId });
    if (!historical) {
      return res.status(404).json({ error: 'Historical data not found' });
    }

    const competitionData = [];

    historical.data.forEach((yearData) => {
      const yearEntries = yearData.historical.filter((entry) =>
        entry.competition_name
          .toLowerCase()
          .includes(competitionName.toLowerCase())
      );

      if (yearEntries.length > 0) {
        competitionData.push({
          year: yearData.year,
          entries: yearEntries,
        });
      }
    });

    res.json(competitionData);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getHistoricalByYearRange = async (req, res) => {
  try {
    const { teamId, startYear, endYear } = req.params;
    const historical = await Historical.findOne({ team_id: teamId });
    if (!historical) {
      return res.status(404).json({ error: 'Historical data not found' });
    }

    const filteredData = historical.data.filter((item) => {
      const year = parseInt(item.year);
      return year >= parseInt(startYear) && year <= parseInt(endYear);
    });

    res.json(filteredData);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getChampionships = async (req, res) => {
  try {
    const { teamId } = req.params;
    const historical = await Historical.findOne({ team_id: teamId });
    if (!historical) {
      return res.status(404).json({ error: 'Historical data not found' });
    }

    const championships = [];

    historical.data.forEach((yearData) => {
      yearData.historical.forEach((entry) => {
        if (entry.title.toLowerCase().includes('champion')) {
          championships.push({
            year: yearData.year,
            season: entry.season_year,
            competition: entry.competition_name,
            competition_type: entry.competition_type,
            honor_id: entry.honor_id,
          });
        }
      });
    });

    championships.sort((a, b) => parseInt(b.year) - parseInt(a.year));
    res.json(championships);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteHistorical = async (req, res) => {
  try {
    const { id } = req.params;
    const historical = await Historical.findOneAndDelete({ team_id: id });
    if (!historical) {
      return res.status(404).json({ error: 'Historical data not found' });
    }
    res.json({ message: 'Historical data deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createHistorical,
  updateHistorical,
  getHistoricalByTeamId,
  getAllHistorical,
  getHistoricalSummary,
  getHistoricalByCompetition,
  getHistoricalByYearRange,
  getChampionships,
  deleteHistorical,
};
