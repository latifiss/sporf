const BasketballStatistics = require('../../../models/basketball/events/statistics.model');

const createStatistics = async (req, res) => {
  try {
    const statisticsData = {
      ...req.body,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const statistics = new BasketballStatistics(statisticsData);
    await statistics.save();

    res.status(201).json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const createMultipleStatistics = async (req, res) => {
  try {
    const statisticsList = req.body.map((item) => ({
      ...item,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const statistics = await BasketballStatistics.insertMany(statisticsList);

    res.status(201).json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const updateStatistics = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = {
      ...req.body,
      updatedAt: new Date(),
    };

    const statistics = await BasketballStatistics.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!statistics) {
      return res.status(404).json({
        success: false,
        error: 'Statistics not found',
      });
    }

    res.json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const getStatisticsById = async (req, res) => {
  try {
    const { id } = req.params;

    const statistics = await BasketballStatistics.findById(id);

    if (!statistics) {
      return res.status(404).json({
        success: false,
        error: 'Statistics not found',
      });
    }

    res.json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const getStatisticsByMatch = async (req, res) => {
  try {
    const { matchId } = req.params;

    const statistics = await BasketballStatistics.findOne({ matchId });

    if (!statistics) {
      return res.status(404).json({
        success: false,
        error: 'Statistics not found for this match',
      });
    }

    res.json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const getStatisticsByTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const statistics = await BasketballStatistics.find({
      $or: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await BasketballStatistics.countDocuments({
      $or: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
    });

    res.json({
      success: true,
      data: statistics,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const getStatisticsByCompetition = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const statistics = await BasketballStatistics.find({ competitionId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await BasketballStatistics.countDocuments({ competitionId });

    res.json({
      success: true,
      data: statistics,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const searchStatistics = async (req, res) => {
  try {
    const {
      matchId,
      homeTeamId,
      awayTeamId,
      competitionId,
      season,
      league,
      period,
      statisticName,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    if (matchId) query.matchId = matchId;
    if (homeTeamId) query.homeTeamId = homeTeamId;
    if (awayTeamId) query.awayTeamId = awayTeamId;
    if (competitionId) query.competitionId = competitionId;
    if (season) query.season = season;
    if (league) query.league = league;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let statistics = await BasketballStatistics.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    if (period) {
      statistics = statistics.filter((stat) =>
        stat.data.statistics.some((s) => s.period === period)
      );
    }

    if (statisticName) {
      statistics = statistics.filter((stat) =>
        stat.data.statistics.some((s) =>
          s.groups.some((g) =>
            g.statisticsItems.some((item) => item.name.includes(statisticName))
          )
        )
      );
    }

    const total = await BasketballStatistics.countDocuments(query);

    res.json({
      success: true,
      data: statistics,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const getStatisticsSummary = async (req, res) => {
  try {
    const { matchId } = req.params;

    const statistics = await BasketballStatistics.findOne({ matchId });

    if (!statistics) {
      return res.status(404).json({
        success: false,
        error: 'Statistics not found for this match',
      });
    }

    const allPeriodStats = statistics.data.statistics.find(
      (s) => s.period === 'All'
    );

    if (!allPeriodStats) {
      return res.status(404).json({
        success: false,
        error: 'All period statistics not found',
      });
    }

    const summary = {
      matchId: statistics.matchId,
      homeTeamId: statistics.homeTeamId,
      awayTeamId: statistics.awayTeamId,
      totals: {},
    };

    allPeriodStats.groups.forEach((group) => {
      group.statisticsItems.forEach((item) => {
        summary.totals[item.name] = {
          home: item.homeValue,
          away: item.awayValue,
          difference: item.homeValue - item.awayValue,
        };
      });
    });

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const getTeamStatisticsSummary = async (req, res) => {
  try {
    const { teamId } = req.params;

    const statistics = await BasketballStatistics.find({
      $or: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
    });

    if (!statistics.length) {
      return res.status(404).json({
        success: false,
        error: 'No statistics found for this team',
      });
    }

    const summary = {
      teamId,
      totalMatches: statistics.length,
      asHome: statistics.filter((s) => s.homeTeamId === teamId).length,
      asAway: statistics.filter((s) => s.awayTeamId === teamId).length,
      averages: {},
    };

    const allStats = {};

    statistics.forEach((stat) => {
      const allPeriodStats = stat.data.statistics.find(
        (s) => s.period === 'All'
      );

      if (allPeriodStats) {
        allPeriodStats.groups.forEach((group) => {
          group.statisticsItems.forEach((item) => {
            if (!allStats[item.name]) {
              allStats[item.name] = { total: 0, count: 0 };
            }

            const isHome = stat.homeTeamId === teamId;
            const value = isHome ? item.homeValue : item.awayValue;

            allStats[item.name].total += value;
            allStats[item.name].count += 1;
          });
        });
      }
    });

    Object.keys(allStats).forEach((statName) => {
      summary.averages[statName] =
        allStats[statName].total / allStats[statName].count;
    });

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const deleteStatistics = async (req, res) => {
  try {
    const { id } = req.params;

    const statistics = await BasketballStatistics.findByIdAndDelete(id);

    if (!statistics) {
      return res.status(404).json({
        success: false,
        error: 'Statistics not found',
      });
    }

    res.json({
      success: true,
      message: 'Statistics deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  createStatistics,
  createMultipleStatistics,
  updateStatistics,
  getStatisticsById,
  getStatisticsByMatch,
  getStatisticsByTeam,
  getStatisticsByCompetition,
  searchStatistics,
  getStatisticsSummary,
  getTeamStatisticsSummary,
  deleteStatistics,
};
