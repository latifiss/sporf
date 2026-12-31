const BasketballStatistics = require('../../../models/basketball/events/statistics.model');

const pagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  return { page, limit, skip: (page - 1) * limit };
};
const idFilter = (value) => String(value);

const createStatistics = async (req, res) => {
  try {
    const statistics = await BasketballStatistics.create(req.body);
    return res.status(201).json({ success: true, data: statistics });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const createMultipleStatistics = async (req, res) => {
  try {
    if (!Array.isArray(req.body) || !req.body.length) {
      return res.status(400).json({ success: false, error: 'Request body must be a non-empty array' });
    }
    const statistics = await BasketballStatistics.insertMany(req.body, { ordered: false });
    return res.status(201).json({ success: true, count: statistics.length, data: statistics });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const updateStatistics = async (req, res) => {
  try {
    const statistics = await BasketballStatistics.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!statistics) return res.status(404).json({ success: false, error: 'Statistics not found' });
    return res.json({ success: true, data: statistics });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const getStatisticsById = async (req, res) => {
  try {
    const statistics = await BasketballStatistics.findById(req.params.id).lean();
    if (!statistics) return res.status(404).json({ success: false, error: 'Statistics not found' });
    return res.json({ success: true, data: statistics });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const getStatisticsByMatch = async (req, res) => {
  try {
    const statistics = await BasketballStatistics.findOne({ matchId: idFilter(req.params.matchId) }).lean();
    if (!statistics) return res.status(404).json({ success: false, error: 'Statistics not found for this match' });
    return res.json({ success: true, data: statistics });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getStatisticsByTeam = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req.query);
    const teamId = idFilter(req.params.teamId);
    const filter = { $or: [{ homeTeamId: teamId }, { awayTeamId: teamId }] };
    const [statistics, total] = await Promise.all([
      BasketballStatistics.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      BasketballStatistics.countDocuments(filter)
    ]);
    return res.json({ success: true, data: statistics, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getStatisticsByCompetition = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req.query);
    const filter = { competitionId: idFilter(req.params.competitionId) };
    const [statistics, total] = await Promise.all([
      BasketballStatistics.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      BasketballStatistics.countDocuments(filter)
    ]);
    return res.json({ success: true, data: statistics, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const searchStatistics = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req.query);
    const filter = {};
    const keys = ['matchId', 'homeTeamId', 'awayTeamId', 'competitionId', 'season', 'league'];
    keys.forEach((key) => {
      if (req.query[key]) filter[key] = req.query[key];
    });
    if (req.query.period) filter['data.statistics.period'] = req.query.period;
    if (req.query.statisticName) {
      const escaped = req.query.statisticName.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
      filter['data.statistics.groups.statisticsItems.name'] = { $regex: escaped, $options: 'i' };
    }
    const [statistics, total] = await Promise.all([
      BasketballStatistics.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      BasketballStatistics.countDocuments(filter)
    ]);
    return res.json({ success: true, data: statistics, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

const getStatisticsSummary = async (req, res) => {
  try {
    const statistics = await BasketballStatistics.findOne({ matchId: idFilter(req.params.matchId) }).lean();
    if (!statistics) return res.status(404).json({ success: false, error: 'Statistics not found for this match' });
    const periods = statistics.data?.statistics || [];
    const allPeriodStats = periods.find((item) => ['ALL', 'All', 'TOTAL', 'Total'].includes(item.period));
    if (!allPeriodStats) return res.status(404).json({ success: false, error: 'Full-game statistics are not available for this match' });

    const summary = {
      matchId: statistics.matchId,
      homeTeamId: statistics.homeTeamId,
      awayTeamId: statistics.awayTeamId,
      totals: {}
    };
    (allPeriodStats.groups || []).forEach((group) => {
      (group.statisticsItems || []).forEach((item) => {
        const home = Number(item.homeValue) || 0;
        const away = Number(item.awayValue) || 0;
        summary.totals[item.name] = { home, away, difference: home - away };
      });
    });
    return res.json({ success: true, data: summary });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const getTeamStatisticsSummary = async (req, res) => {
  try {
    const teamId = idFilter(req.params.teamId);
    const filter = { $or: [{ homeTeamId: teamId }, { awayTeamId: teamId }] };
    const statistics = await BasketballStatistics.find(filter).lean();
    if (!statistics.length) return res.status(404).json({ success: false, error: 'No statistics found for this team' });

    const summary = {
      teamId,
      totalMatches: statistics.length,
      asHome: statistics.filter((item) => String(item.homeTeamId) === teamId).length,
      asAway: statistics.filter((item) => String(item.awayTeamId) === teamId).length,
      averages: {}
    };
    const totals = {};
    statistics.forEach((stat) => {
      const period = (stat.data?.statistics || []).find((item) => ['ALL', 'All', 'TOTAL', 'Total'].includes(item.period));
      if (!period) return;
      const isHome = String(stat.homeTeamId) === teamId;
      (period.groups || []).forEach((group) => {
        (group.statisticsItems || []).forEach((item) => {
          const value = Number(isHome ? item.homeValue : item.awayValue);
          if (!Number.isFinite(value)) return;
          if (!totals[item.name]) totals[item.name] = { total: 0, count: 0 };
          totals[item.name].total += value;
          totals[item.name].count += 1;
        });
      });
    });
    Object.entries(totals).forEach(([name, value]) => {
      summary.averages[name] = value.count ? value.total / value.count : 0;
    });
    return res.json({ success: true, data: summary });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

const deleteStatistics = async (req, res) => {
  try {
    const statistics = await BasketballStatistics.findByIdAndDelete(req.params.id);
    if (!statistics) return res.status(404).json({ success: false, error: 'Statistics not found' });
    return res.json({ success: true, message: 'Statistics deleted successfully' });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

module.exports = {
  createStatistics, createMultipleStatistics, updateStatistics, getStatisticsById,
  getStatisticsByMatch, getStatisticsByTeam, getStatisticsByCompetition,
  searchStatistics, getStatisticsSummary, getTeamStatisticsSummary, deleteStatistics
};
