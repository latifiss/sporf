const richStatisticsHandlers = (() => {
  const exports = {};
const MatchStatistics = require('../../../models/football/events/statistics.model');
const { FootballMatch: Match } = require('../../../models/football/events/event.model');

exports.getMatchStatisticsByMatchId = async (req, res) => {
  try {
    const { match_id } = req.params;

    const statistics = await MatchStatistics.findOne({ match_id });

    if (!statistics) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Match statistics not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: statistics,
      message: 'Match statistics retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching match statistics:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving match statistics',
    });
  }
};

exports.getStatisticsByMatchIds = async (req, res) => {
  try {
    const { match_ids } = req.body;

    if (!match_ids || !Array.isArray(match_ids)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_ids must be an array',
      });
    }

    const statistics = await MatchStatistics.find({
      match_id: { $in: match_ids },
    });

    res.status(200).json({
      code: 1,
      data: statistics,
      message: 'Match statistics retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching statistics by match ids:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving match statistics',
    });
  }
};

exports.upsertMatchStatistics = async (req, res) => {
  try {
    const { match_id } = req.body;

    if (!match_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_id is required',
      });
    }

    const existingStatistics = await MatchStatistics.findOne({ match_id });

    let result;
    if (existingStatistics) {
      result = await MatchStatistics.findOneAndUpdate({ match_id }, req.body, {
        new: true,
        runValidators: true,
        upsert: false,
      });
    } else {
      result = new MatchStatistics(req.body);
      await result.save();
    }

    res.status(200).json({
      code: 1,
      data: result,
      message: existingStatistics
        ? 'Match statistics updated successfully'
        : 'Match statistics created successfully',
    });
  } catch (error) {
    console.error('Error upserting match statistics:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Validation error: ' + error.message,
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error saving match statistics',
    });
  }
};

exports.createMatchStatistics = async (req, res) => {
  try {
    const { match_id } = req.body;

    if (!match_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_id is required',
      });
    }

    const existing = await MatchStatistics.findOne({ match_id });
    if (existing) {
      return res.status(409).json({
        code: 0,
        data: null,
        message: 'Match statistics already exist for this match',
      });
    }

    const statistics = new MatchStatistics(req.body);
    await statistics.save();

    res.status(201).json({
      code: 1,
      data: statistics,
      message: 'Match statistics created successfully',
    });
  } catch (error) {
    console.error('Error creating match statistics:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Validation error: ' + error.message,
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error creating match statistics',
    });
  }
};

exports.updateMatchStatistics = async (req, res) => {
  try {
    const { match_id } = req.params;

    const statistics = await MatchStatistics.findOneAndUpdate(
      { match_id },
      req.body,
      {
        new: true,
        runValidators: true,
        upsert: false,
      }
    );

    if (!statistics) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Match statistics not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: statistics,
      message: 'Match statistics updated successfully',
    });
  } catch (error) {
    console.error('Error updating match statistics:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Validation error: ' + error.message,
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error updating match statistics',
    });
  }
};

exports.deleteMatchStatistics = async (req, res) => {
  try {
    const { match_id } = req.params;

    const statistics = await MatchStatistics.findOneAndDelete({ match_id });

    if (!statistics) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Match statistics not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: null,
      message: 'Match statistics deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting match statistics:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error deleting match statistics',
    });
  }
};

exports.getStatisticsByPeriod = async (req, res) => {
  try {
    const { match_id } = req.params;
    const { period = 'ALL' } = req.query;

    const statistics = await MatchStatistics.findOne(
      { match_id },
      {
        statistics: {
          $elemMatch: { period: period },
        },
      }
    );

    if (
      !statistics ||
      !statistics.statistics ||
      statistics.statistics.length === 0
    ) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: `Statistics for period ${period} not found`,
      });
    }

    res.status(200).json({
      code: 1,
      data: statistics.statistics[0],
      message: `Statistics for period ${period} retrieved successfully`,
    });
  } catch (error) {
    console.error('Error fetching statistics by period:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving statistics by period',
    });
  }
};

exports.getStatisticsByGroup = async (req, res) => {
  try {
    const { match_id } = req.params;
    const { groupName, period = 'ALL' } = req.query;

    const statistics = await MatchStatistics.aggregate([
      { $match: { match_id: match_id } },
      { $unwind: '$statistics' },
      { $match: { 'statistics.period': period } },
      { $unwind: '$statistics.groups' },
      { $match: { 'statistics.groups.groupName': groupName } },
      {
        $project: {
          period: '$statistics.period',
          group: '$statistics.groups.groupName',
          statisticsItems: '$statistics.groups.statisticsItems',
        },
      },
    ]);

    if (!statistics || statistics.length === 0) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: `Statistics for group ${groupName} not found`,
      });
    }

    res.status(200).json({
      code: 1,
      data: statistics[0],
      message: `Statistics for group ${groupName} retrieved successfully`,
    });
  } catch (error) {
    console.error('Error fetching statistics by group:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving statistics by group',
    });
  }
};

exports.getSpecificStat = async (req, res) => {
  try {
    const { match_id } = req.params;
    const { statName, period = 'ALL' } = req.query;

    const statistics = await MatchStatistics.aggregate([
      { $match: { match_id: match_id } },
      { $unwind: '$statistics' },
      { $match: { 'statistics.period': period } },
      { $unwind: '$statistics.groups' },
      { $unwind: '$statistics.groups.statisticsItems' },
      {
        $match: {
          'statistics.groups.statisticsItems.name': statName,
        },
      },
      {
        $project: {
          period: '$statistics.period',
          group: '$statistics.groups.groupName',
          stat: '$statistics.groups.statisticsItems',
        },
      },
    ]);

    if (!statistics || statistics.length === 0) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: `Stat ${statName} not found`,
      });
    }

    res.status(200).json({
      code: 1,
      data: statistics[0],
      message: 'Specific stat retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching specific stat:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving specific stat',
    });
  }
};

exports.getTeamStatistics = async (req, res) => {
  try {
    const { match_id, team } = req.params;
    const { period = 'ALL' } = req.query;

    const isHome = team.toLowerCase() === 'home';
    const teamField = isHome ? 'homeValue' : 'awayValue';
    const opponentField = isHome ? 'awayValue' : 'homeValue';

    const statistics = await MatchStatistics.aggregate([
      { $match: { match_id: match_id } },
      { $unwind: '$statistics' },
      { $match: { 'statistics.period': period } },
      { $unwind: '$statistics.groups' },
      { $unwind: '$statistics.groups.statisticsItems' },
      {
        $project: {
          period: '$statistics.period',
          group: '$statistics.groups.groupName',
          name: '$statistics.groups.statisticsItems.name',
          value: `$statistics.groups.statisticsItems.${teamField}`,
          opponentValue: `$statistics.groups.statisticsItems.${opponentField}`,
          compareCode: '$statistics.groups.statisticsItems.compareCode',
        },
      },
    ]);

    if (!statistics || statistics.length === 0) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: `Team statistics not found`,
      });
    }

    const teamStats = statistics.reduce((acc, stat) => {
      if (!acc[stat.group]) {
        acc[stat.group] = [];
      }
      acc[stat.group].push({
        name: stat.name,
        value: stat.value,
        opponentValue: stat.opponentValue,
        compareCode: stat.compareCode,
      });
      return acc;
    }, {});

    res.status(200).json({
      code: 1,
      data: {
        team: team,
        period: period,
        statistics: teamStats,
      },
      message: 'Team statistics retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching team statistics:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team statistics',
    });
  }
};

exports.compareTeamStats = async (req, res) => {
  try {
    const { match_id } = req.params;
    const { statName } = req.query;

    const statistics = await MatchStatistics.aggregate([
      { $match: { match_id: match_id } },
      { $unwind: '$statistics' },
      { $match: { 'statistics.period': 'ALL' } },
      { $unwind: '$statistics.groups' },
      { $unwind: '$statistics.groups.statisticsItems' },
      {
        $match: {
          'statistics.groups.statisticsItems.name': statName,
        },
      },
      {
        $project: {
          stat: '$statistics.groups.statisticsItems',
          winner: {
            $cond: {
              if: {
                $gt: [
                  '$statistics.groups.statisticsItems.homeValue',
                  '$statistics.groups.statisticsItems.awayValue',
                ],
              },
              then: 'home',
              else: {
                $cond: {
                  if: {
                    $lt: [
                      '$statistics.groups.statisticsItems.homeValue',
                      '$statistics.groups.statisticsItems.awayValue',
                    ],
                  },
                  then: 'away',
                  else: 'draw',
                },
              },
            },
          },
        },
      },
    ]);

    if (!statistics || statistics.length === 0) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: `Comparison data not found for ${statName}`,
      });
    }

    const match = await Match.findOne({ id: match_id });

    const comparison = {
      match_id: match_id,
      stat_name: statName,
      home_team: match ? match.homeTeam.name : null,
      away_team: match ? match.awayTeam.name : null,
      home_value: statistics[0].stat.homeValue,
      away_value: statistics[0].stat.awayValue,
      winner: statistics[0].winner,
      difference: Math.abs(
        statistics[0].stat.homeValue - statistics[0].stat.awayValue
      ),
    };

    res.status(200).json({
      code: 1,
      data: comparison,
      message: 'Team comparison retrieved successfully',
    });
  } catch (error) {
    console.error('Error comparing team stats:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error comparing team stats',
    });
  }
};

exports.getStatisticsSummary = async (req, res) => {
  try {
    const { match_id } = req.params;
    const { period = 'ALL' } = req.query;

    const statistics = await MatchStatistics.findOne(
      { match_id },
      {
        statistics: {
          $elemMatch: { period: period },
        },
      }
    );

    if (
      !statistics ||
      !statistics.statistics ||
      statistics.statistics.length === 0
    ) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Match statistics not found',
      });
    }

    const match = await Match.findOne({ id: match_id });
    const periodStats = statistics.statistics[0];

    const summary = {
      match_id: match_id,
      period: period,
      home_team: match ? match.homeTeam.name : null,
      away_team: match ? match.awayTeam.name : null,
      total_groups: periodStats.groups.length,
      total_stats: 0,
      key_statistics: {},
      team_advantages: {
        home: [],
        away: [],
        equal: [],
      },
    };

    periodStats.groups.forEach((group) => {
      summary.total_stats += group.statisticsItems.length;

      group.statisticsItems.forEach((item) => {
        if (
          [
            'possession',
            'shots',
            'shots_on_target',
            'passes',
            'corners',
            'fouls',
          ].includes(item.name)
        ) {
          summary.key_statistics[item.name] = {
            home: item.homeValue,
            away: item.awayValue,
            unit: item.fields === 'ball_possession' ? '%' : '',
          };
        }

        if (item.compareCode === 1) {
          summary.team_advantages.home.push(item.name);
        } else if (item.compareCode === 2) {
          summary.team_advantages.away.push(item.name);
        } else if (item.compareCode === 0) {
          summary.team_advantages.equal.push(item.name);
        }
      });
    });

    res.status(200).json({
      code: 1,
      data: summary,
      message: 'Statistics summary retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching statistics summary:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving statistics summary',
    });
  }
};

exports.getTeamPerformanceStats = async (req, res) => {
  try {
    const { team_id } = req.params;
    const { limit = 10, statName } = req.query;

    const teamMatches = await Match.find({
      $or: [{ 'homeTeam.id': team_id }, { 'awayTeam.id': team_id }],
      'status.type': 'finished',
    })
      .sort({ startTimestamp: -1 })
      .limit(parseInt(limit));

    const matchIds = teamMatches.map((match) => match.id);

    const statistics = await MatchStatistics.find({
      match_id: { $in: matchIds },
    });

    const performanceStats = [];

    teamMatches.forEach((match) => {
      const isHome = match.homeTeam.id === team_id;
      const matchStats = statistics.find((stat) => stat.match_id === match.id);

      if (matchStats) {
        const allPeriod = matchStats.statistics.find((s) => s.period === 'ALL');

        if (allPeriod) {
          let statValue = null;
          let opponentValue = null;

          if (statName) {
            allPeriod.groups.forEach((group) => {
              group.statisticsItems.forEach((item) => {
                if (item.name === statName) {
                  statValue = isHome ? item.homeValue : item.awayValue;
                  opponentValue = isHome ? item.awayValue : item.homeValue;
                }
              });
            });
          }

          const teamPerformance = {
            match_id: match.id,
            date: new Date(match.startTimestamp * 1000)
              .toISOString()
              .split('T')[0],
            opponent: isHome ? match.awayTeam.name : match.homeTeam.name,
            is_home: isHome,
            result: `${
              isHome ? match.homeScore.current : match.awayScore.current
            }-${isHome ? match.awayScore.current : match.homeScore.current}`,
            specific_stat: statName
              ? {
                  name: statName,
                  value: statValue,
                  opponent_value: opponentValue,
                }
              : null,
          };

          performanceStats.push(teamPerformance);
        }
      }
    });

    res.status(200).json({
      code: 1,
      data: {
        team_id: team_id,
        team_name:
          teamMatches.length > 0
            ? teamMatches[0].homeTeam.id === team_id
              ? teamMatches[0].homeTeam.name
              : teamMatches[0].awayTeam.name
            : null,
        performance_stats: performanceStats,
      },
      message: 'Team performance statistics retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching team performance stats:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team performance statistics',
    });
  }
};

exports.getLeagueAverageStats = async (req, res) => {
  try {
    const { competitionId } = req.params;
    const { statName } = req.query;

    const matches = await Match.find({
      'tournament.id': competitionId,
      'status.type': 'finished',
    }).limit(100);

    const matchIds = matches.map((match) => match.id);

    const statistics = await MatchStatistics.find({
      match_id: { $in: matchIds },
    });

    let totalHomeValue = 0;
    let totalAwayValue = 0;
    let matchCount = 0;

    statistics.forEach((stat) => {
      const allPeriod = stat.statistics.find((s) => s.period === 'ALL');

      if (allPeriod) {
        allPeriod.groups.forEach((group) => {
          group.statisticsItems.forEach((item) => {
            if (item.name === statName) {
              totalHomeValue += item.homeValue;
              totalAwayValue += item.awayValue;
              matchCount++;
            }
          });
        });
      }
    });

    if (matchCount === 0) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: `No statistics found for ${statName} in this competition`,
      });
    }

    const leagueAverage = {
      competition_id: competitionId,
      stat_name: statName,
      average_home_value: parseFloat((totalHomeValue / matchCount).toFixed(2)),
      average_away_value: parseFloat((totalAwayValue / matchCount).toFixed(2)),
      average_total_value: parseFloat(
        ((totalHomeValue + totalAwayValue) / (matchCount * 2)).toFixed(2)
      ),
      matches_analyzed: matchCount,
    };

    res.status(200).json({
      code: 1,
      data: leagueAverage,
      message: 'League average statistics retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching league average stats:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving league average statistics',
    });
  }
};

exports.bulkUpsertMatchStatistics = async (req, res) => {
  try {
    const { records } = req.body;

    if (!records || !Array.isArray(records)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'records must be an array',
      });
    }

    const operations = [];
    const results = [];
    const errors = [];

    for (const record of records) {
      if (!record.match_id) {
        errors.push({ record, error: 'match_id is required' });
        continue;
      }

      operations.push({
        updateOne: {
          filter: { match_id: record.match_id },
          update: { $set: record },
          upsert: true,
        },
      });
    }

    if (operations.length > 0) {
      const bulkResult = await MatchStatistics.bulkWrite(operations, {
        ordered: false,
      });
      results.push(bulkResult);
    }

    res.status(200).json({
      code: 1,
      data: {
        results,
        errors,
        total_processed: operations.length,
        total_errors: errors.length,
      },
      message: 'Bulk match statistics operation completed',
    });
  } catch (error) {
    console.error('Error in bulk match statistics upsert:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error performing bulk match statistics operation',
    });
  }
};

exports.searchStatistics = async (req, res) => {
  try {
    const { statName, minValue, maxValue, team } = req.query;
    const { limit = 50 } = req.query;

    const allStatistics = await MatchStatistics.find().limit(
      parseInt(limit) * 2
    );

    const results = [];

    allStatistics.forEach((stat) => {
      const allPeriod = stat.statistics.find((s) => s.period === 'ALL');

      if (allPeriod) {
        allPeriod.groups.forEach((group) => {
          group.statisticsItems.forEach((item) => {
            if (item.name === statName) {
              const value =
                team === 'home'
                  ? item.homeValue
                  : team === 'away'
                  ? item.awayValue
                  : Math.max(item.homeValue, item.awayValue);

              const passesMin = !minValue || value >= parseFloat(minValue);
              const passesMax = !maxValue || value <= parseFloat(maxValue);

              if (passesMin && passesMax) {
                results.push({
                  match_id: stat.match_id,
                  stat_name: item.name,
                  home_value: item.homeValue,
                  away_value: item.awayValue,
                  compare_code: item.compareCode,
                });
              }
            }
          });
        });
      }
    });

    res.status(200).json({
      code: 1,
      data: results.slice(0, parseInt(limit)),
      message: 'Statistics search completed',
    });
  } catch (error) {
    console.error('Error searching statistics:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error searching statistics',
    });
  }
};

  return exports;
})();

const teamStatisticsHandlers = (() => {
  const exports = {};
const { matchStats } = require('../../../models/football/events/statistics.model');

const createMatchStats = async (req, res) => {
  try {
    const stats = new matchStats(req.body);
    await stats.save();
    res.status(201).json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateMatchStats = async (req, res) => {
  try {
    const { matchId } = req.params;
    const updatedStats = await matchStats.findOneAndUpdate(
      { match_id: matchId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedStats) {
      return res.status(404).json({ error: 'Match statistics not found' });
    }
    res.json(updatedStats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getMatchStats = async (req, res) => {
  try {
    const { matchId } = req.params;
    const stats = await matchStats.findOne({ match_id: matchId });
    if (!stats) {
      return res.status(404).json({ error: 'Match statistics not found' });
    }
    res.json(stats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamMatchStats = async (req, res) => {
  try {
    const { matchId, teamId } = req.params;
    const stats = await matchStats.findOne({ match_id: matchId });

    if (!stats) {
      return res.status(404).json({ error: 'Match statistics not found' });
    }
    if (!stats.home_team || !stats.away_team) {
      return res.status(404).json({ error: 'Team-level statistics are not available for this match' });
    }

    const teamStats =
      String(stats.home_team.team_id ?? '') === String(teamId)
        ? stats.home_team
        : String(stats.away_team.team_id ?? '') === String(teamId)
        ? stats.away_team
        : null;

    if (!teamStats) {
      return res.status(404).json({ error: 'Team not found in this match' });
    }

    res.json(teamStats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const compareMatchStats = async (req, res) => {
  try {
    const { matchId } = req.params;
    const stats = await matchStats.findOne({ match_id: matchId });

    if (!stats) {
      return res.status(404).json({ error: 'Match statistics not found' });
    }
    if (!stats.home_team || !stats.away_team) {
      return res.status(404).json({ error: 'Team-level statistics are not available for this match' });
    }

    const comparison = {
      match_id: stats.match_id,
      possession: {
        home: stats.home_team.possession,
        away: stats.away_team.possession,
      },
      shots: {
        home: stats.home_team.total_shots,
        away: stats.away_team.total_shots,
      },
      shots_on_target: {
        home: stats.home_team.shots_on_target,
        away: stats.away_team.shots_on_target,
      },
      corners: {
        home: stats.home_team.corners,
        away: stats.away_team.corners,
      },
      fouls: {
        home: stats.home_team.fouls,
        away: stats.away_team.fouls,
      },
      cards: {
        yellow: {
          home: stats.home_team.yellow_cards,
          away: stats.away_team.yellow_cards,
        },
        red: {
          home: stats.home_team.red_cards,
          away: stats.away_team.red_cards,
        },
      },
    };

    res.json(comparison);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getTeamSeasonStats = async (req, res) => {
  try {
    const { teamId } = req.params;
    const allStats = await matchStats.find({
      $or: [{ 'home_team.team_id': teamId }, { 'away_team.team_id': teamId }],
    });

    if (!allStats || allStats.length === 0) {
      return res
        .status(404)
        .json({ error: 'No statistics found for this team' });
    }

    const aggregatedStats = {
      team_id: teamId,
      team_name:
        allStats[0].home_team.team_id.toString() === teamId.toString()
          ? allStats[0].home_team.team_name
          : allStats[0].away_team.team_name,
      total_matches: allStats.length,
      avg_possession: 0,
      total_shots: 0,
      total_shots_on_target: 0,
      total_fouls: 0,
      total_yellow_cards: 0,
      total_red_cards: 0,
      total_corners: 0,
    };

    allStats.forEach((match) => {
      const isHome = match.home_team.team_id.toString() === teamId.toString();
      const teamData = isHome ? match.home_team : match.away_team;

      aggregatedStats.avg_possession += teamData.possession || 0;
      aggregatedStats.total_shots += teamData.total_shots || 0;
      aggregatedStats.total_shots_on_target += teamData.shots_on_target || 0;
      aggregatedStats.total_fouls += teamData.fouls || 0;
      aggregatedStats.total_yellow_cards += teamData.yellow_cards || 0;
      aggregatedStats.total_red_cards += teamData.red_cards || 0;
      aggregatedStats.total_corners += teamData.corners || 0;
    });

    aggregatedStats.avg_possession = parseFloat(
      (aggregatedStats.avg_possession / allStats.length).toFixed(1)
    );
    aggregatedStats.avg_shots_per_match = parseFloat(
      (aggregatedStats.total_shots / allStats.length).toFixed(1)
    );
    aggregatedStats.avg_fouls_per_match = parseFloat(
      (aggregatedStats.total_fouls / allStats.length).toFixed(1)
    );

    res.json(aggregatedStats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteMatchStats = async (req, res) => {
  try {
    const { matchId } = req.params;
    const deletedStats = await matchStats.findOneAndDelete({
      match_id: matchId,
    });
    if (!deletedStats) {
      return res.status(404).json({ error: 'Match statistics not found' });
    }
    res.json({ message: 'Match statistics deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

return {
  createMatchStats,
  updateMatchStats,
  getMatchStats,
  getTeamMatchStats,
  compareMatchStats,
  getTeamSeasonStats,
  deleteMatchStats,
};
})();

module.exports = { ...richStatisticsHandlers, ...teamStatisticsHandlers };
