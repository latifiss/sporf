const Honour = require('../../../models/football/teams/honours.model');

const createHonour = async (req, res) => {
  try {
    const honour = new Honour(req.body);
    await honour.save();
    res.status(201).json(honour);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateHonour = async (req, res) => {
  try {
    const { id } = req.params;
    const honour = await Honour.findOneAndUpdate({ team_id: id }, req.body, {
      new: true,
      runValidators: true,
    });
    if (!honour) {
      return res.status(404).json({ error: 'Honours not found' });
    }
    res.json(honour);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getHonoursByTeamId = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { competition, sortBy = 'last', sortOrder = 'desc' } = req.query;

    const honour = await Honour.findOne({ team_id: teamId });
    if (!honour) {
      return res.status(404).json({ error: 'Honours not found' });
    }

    let honours = honour.data;

    if (competition) {
      honours = honours.filter((h) =>
        h.competition_name.toLowerCase().includes(competition.toLowerCase())
      );
    }

    honours.sort((a, b) => {
      if (sortBy === 'last') {
        return sortOrder === 'desc'
          ? parseInt(b.last) - parseInt(a.last)
          : parseInt(a.last) - parseInt(b.last);
      } else if (sortBy === 'total') {
        return sortOrder === 'desc' ? b.total - a.total : a.total - b.total;
      }
      return 0;
    });

    res.json(honours);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllHonours = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const honours = await Honour.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    const total = await Honour.countDocuments();
    res.json({
      honours,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getHonoursSummary = async (req, res) => {
  try {
    const { teamId } = req.params;
    const honour = await Honour.findOne({ team_id: teamId });
    if (!honour) {
      return res.status(404).json({ error: 'Honours not found' });
    }

    const summary = {
      totalHonours: honour.data.length,
      totalTitles: 0,
      competitions: new Set(),
      latestHonour: null,
      mostHonours: null,
      byCompetition: {},
      byDecade: {},
    };

    honour.data.forEach((h) => {
      summary.totalTitles += h.total;
      summary.competitions.add(h.competition_name);

      if (!summary.byCompetition[h.competition_name]) {
        summary.byCompetition[h.competition_name] = 0;
      }
      summary.byCompetition[h.competition_name] += h.total;

      const decade = Math.floor(parseInt(h.last) / 10) * 10;
      if (!summary.byDecade[decade]) {
        summary.byDecade[decade] = 0;
      }
      summary.byDecade[decade] += h.total;
    });

    summary.competitions = Array.from(summary.competitions);

    if (honour.data.length > 0) {
      summary.latestHonour = honour.data.sort(
        (a, b) => parseInt(b.last) - parseInt(a.last)
      )[0];
      summary.mostHonours = Object.entries(summary.byCompetition).sort(
        (a, b) => b[1] - a[1]
      )[0];
    }

    res.json(summary);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getHonoursByCompetition = async (req, res) => {
  try {
    const { teamId, competitionName } = req.params;
    const honour = await Honour.findOne({ team_id: teamId });
    if (!honour) {
      return res.status(404).json({ error: 'Honours not found' });
    }

    const competitionHonours = honour.data.filter((h) =>
      h.competition_name.toLowerCase().includes(competitionName.toLowerCase())
    );

    res.json(competitionHonours);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getLatestHonours = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 5 } = req.query;

    const honour = await Honour.findOne({ team_id: teamId });
    if (!honour) {
      return res.status(404).json({ error: 'Honours not found' });
    }

    const latestHonours = honour.data
      .sort((a, b) => parseInt(b.last) - parseInt(a.last))
      .slice(0, parseInt(limit))
      .map((h) => ({
        honour_name: h.honor_name,
        competition: h.competition_name,
        season: h.season,
        last_won: h.last,
        total_titles: h.total,
      }));

    res.json(latestHonours);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTotalTitles = async (req, res) => {
  try {
    const { teamId } = req.params;
    const honour = await Honour.findOne({ team_id: teamId });
    if (!honour) {
      return res.status(404).json({ error: 'Honours not found' });
    }

    const totalTitles = honour.data.reduce((sum, h) => sum + h.total, 0);

    res.json({
      team_id: teamId,
      total_honours: honour.data.length,
      total_titles: totalTitles,
      breakdown: honour.data.map((h) => ({
        competition: h.competition_name,
        titles: h.total,
        last_won: h.last,
      })),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getHonoursTimeline = async (req, res) => {
  try {
    const { teamId } = req.params;
    const honour = await Honour.findOne({ team_id: teamId });
    if (!honour) {
      return res.status(404).json({ error: 'Honours not found' });
    }

    const timeline = {};

    honour.data.forEach((h) => {
      const year = parseInt(h.last);
      if (!timeline[year]) {
        timeline[year] = [];
      }
      timeline[year].push({
        honour: h.honor_name,
        competition: h.competition_name,
        season: h.season,
      });
    });

    const sortedTimeline = Object.keys(timeline)
      .sort((a, b) => parseInt(b) - parseInt(a))
      .reduce((obj, key) => {
        obj[key] = timeline[key];
        return obj;
      }, {});

    res.json(sortedTimeline);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteHonour = async (req, res) => {
  try {
    const { id } = req.params;
    const honour = await Honour.findOneAndDelete({ team_id: id });
    if (!honour) {
      return res.status(404).json({ error: 'Honours not found' });
    }
    res.json({ message: 'Honours deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createHonour,
  updateHonour,
  getHonoursByTeamId,
  getAllHonours,
  getHonoursSummary,
  getHonoursByCompetition,
  getLatestHonours,
  getTotalTitles,
  getHonoursTimeline,
  deleteHonour,
};
