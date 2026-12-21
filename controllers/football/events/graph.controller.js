const Graph = require('../../../models/football/events/graph.model');

exports.getGraphByMatchId = async (req, res) => {
  try {
    const { match_id } = req.params;

    const graph = await Graph.findOne({ match_id });

    if (!graph) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Graph data not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: graph,
      message: 'Graph data retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching graph data:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving graph data',
    });
  }
};

exports.getGraphsByMatchIds = async (req, res) => {
  try {
    const { match_ids } = req.body;

    if (!match_ids || !Array.isArray(match_ids)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_ids must be an array',
      });
    }

    const graphs = await Graph.find({
      match_id: { $in: match_ids },
    });

    res.status(200).json({
      code: 1,
      data: graphs,
      message: 'Graphs retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching graphs by match ids:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving graphs',
    });
  }
};

exports.upsertGraph = async (req, res) => {
  try {
    const { match_id, graphPoints } = req.body;

    if (!match_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_id is required',
      });
    }

    if (!graphPoints || !Array.isArray(graphPoints)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'graphPoints must be an array',
      });
    }

    const pointsMap = new Map();
    graphPoints.forEach((point) => {
      if (point.minute !== undefined && point.value !== undefined) {
        pointsMap.set(point.minute.toString(), point.value);
      }
    });

    const graphData = {
      ...req.body,
      points: Object.fromEntries(pointsMap),
    };

    const existingGraph = await Graph.findOne({ match_id });

    let result;
    if (existingGraph) {
      result = await Graph.findOneAndUpdate({ match_id }, graphData, {
        new: true,
        runValidators: true,
        upsert: false,
      });
    } else {
      result = new Graph(graphData);
      await result.save();
    }

    res.status(200).json({
      code: 1,
      data: result,
      message: existingGraph
        ? 'Graph updated successfully'
        : 'Graph created successfully',
    });
  } catch (error) {
    console.error('Error upserting graph:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Validation error: ' + error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Duplicate match_id',
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error saving graph data',
    });
  }
};

exports.createGraph = async (req, res) => {
  try {
    const { match_id } = req.body;

    if (!match_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_id is required',
      });
    }

    const existing = await Graph.findOne({ match_id });
    if (existing) {
      return res.status(409).json({
        code: 0,
        data: null,
        message: 'Graph already exists for this match',
      });
    }

    const { graphPoints } = req.body;
    if (!graphPoints || !Array.isArray(graphPoints)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'graphPoints must be an array',
      });
    }

    const pointsMap = new Map();
    graphPoints.forEach((point) => {
      if (point.minute !== undefined && point.value !== undefined) {
        pointsMap.set(point.minute.toString(), point.value);
      }
    });

    const graphData = {
      ...req.body,
      points: Object.fromEntries(pointsMap),
    };

    const graph = new Graph(graphData);
    await graph.save();

    res.status(201).json({
      code: 1,
      data: graph,
      message: 'Graph created successfully',
    });
  } catch (error) {
    console.error('Error creating graph:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Validation error: ' + error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Duplicate match_id',
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error creating graph',
    });
  }
};

exports.updateGraph = async (req, res) => {
  try {
    const { match_id } = req.params;

    const { graphPoints } = req.body;
    if (graphPoints && Array.isArray(graphPoints)) {
      const pointsMap = new Map();
      graphPoints.forEach((point) => {
        if (point.minute !== undefined && point.value !== undefined) {
          pointsMap.set(point.minute.toString(), point.value);
        }
      });
      req.body.points = Object.fromEntries(pointsMap);
    }

    const graph = await Graph.findOneAndUpdate({ match_id }, req.body, {
      new: true,
      runValidators: true,
      upsert: false,
    });

    if (!graph) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Graph not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: graph,
      message: 'Graph updated successfully',
    });
  } catch (error) {
    console.error('Error updating graph:', error);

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
      message: 'Error updating graph',
    });
  }
};

exports.deleteGraph = async (req, res) => {
  try {
    const { match_id } = req.params;

    const graph = await Graph.findOneAndDelete({ match_id });

    if (!graph) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Graph not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: null,
      message: 'Graph deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting graph:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error deleting graph',
    });
  }
};

exports.getGraphStats = async (req, res) => {
  try {
    const { match_id } = req.params;

    const graph = await Graph.findOne({ match_id });

    if (!graph) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Graph data not found for this match',
      });
    }

    if (!graph.graphPoints || graph.graphPoints.length === 0) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'No graph points available',
      });
    }

    const points = graph.graphPoints;

    const total = points.reduce((sum, point) => sum + point.value, 0);
    const average = total / points.length;

    const homeDominance = points.filter((p) => p.value > 0).length;
    const awayDominance = points.filter((p) => p.value < 0).length;
    const neutral = points.filter((p) => p.value === 0).length;

    const maxHome = Math.max(
      ...points.map((p) => p.value).filter((v) => v > 0)
    );
    const maxAway = Math.min(
      ...points.map((p) => p.value).filter((v) => v < 0)
    );

    const sortedByTime = [...points].sort((a, b) => a.minute - b.minute);
    const firstHalfPoints = sortedByTime.filter((p) => p.minute <= 45);
    const secondHalfPoints = sortedByTime.filter((p) => p.minute > 45);

    const firstHalfAvg =
      firstHalfPoints.length > 0
        ? firstHalfPoints.reduce((sum, p) => sum + p.value, 0) /
          firstHalfPoints.length
        : 0;

    const secondHalfAvg =
      secondHalfPoints.length > 0
        ? secondHalfPoints.reduce((sum, p) => sum + p.value, 0) /
          secondHalfPoints.length
        : 0;

    const stats = {
      match_id: graph.match_id,
      periodCount: graph.periodCount,
      periodTime: graph.periodTime,
      total_points: points.length,
      average_dominance: parseFloat(average.toFixed(2)),
      home_dominance_minutes: homeDominance,
      away_dominance_minutes: awayDominance,
      neutral_minutes: neutral,
      home_dominance_percentage: parseFloat(
        ((homeDominance / points.length) * 100).toFixed(1)
      ),
      away_dominance_percentage: parseFloat(
        ((awayDominance / points.length) * 100).toFixed(1)
      ),
      max_home_dominance: maxHome,
      max_away_dominance: Math.abs(maxAway),
      first_half_average: parseFloat(firstHalfAvg.toFixed(2)),
      second_half_average: parseFloat(secondHalfAvg.toFixed(2)),
      trend:
        firstHalfAvg > secondHalfAvg
          ? 'decreased'
          : firstHalfAvg < secondHalfAvg
          ? 'increased'
          : 'stable',
    };

    res.status(200).json({
      code: 1,
      data: stats,
      message: 'Graph statistics retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting graph stats:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving graph statistics',
    });
  }
};

exports.getGraphByMinuteRange = async (req, res) => {
  try {
    const { match_id } = req.params;
    const { start = 0, end = 90 } = req.query;

    const startMinute = parseInt(start);
    const endMinute = parseInt(end);

    if (isNaN(startMinute) || isNaN(endMinute)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Invalid minute range',
      });
    }

    const graph = await Graph.findOne({ match_id });

    if (!graph) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Graph data not found for this match',
      });
    }

    const filteredPoints = graph.graphPoints.filter(
      (point) => point.minute >= startMinute && point.minute <= endMinute
    );

    const filteredGraph = {
      match_id: graph.match_id,
      periodCount: graph.periodCount,
      periodTime: graph.periodTime,
      graphPoints: filteredPoints,
      points: filteredPoints.reduce((map, point) => {
        map[point.minute] = point.value;
        return map;
      }, {}),
    };

    res.status(200).json({
      code: 1,
      data: filteredGraph,
      message: 'Graph range data retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting graph by range:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving graph range data',
    });
  }
};

exports.bulkUpsertGraphs = async (req, res) => {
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

      if (!record.graphPoints || !Array.isArray(record.graphPoints)) {
        errors.push({ record, error: 'graphPoints must be an array' });
        continue;
      }

      const pointsMap = new Map();
      record.graphPoints.forEach((point) => {
        if (point.minute !== undefined && point.value !== undefined) {
          pointsMap.set(point.minute.toString(), point.value);
        }
      });

      const graphData = {
        ...record,
        points: Object.fromEntries(pointsMap),
      };

      operations.push({
        updateOne: {
          filter: { match_id: record.match_id },
          update: { $set: graphData },
          upsert: true,
        },
      });
    }

    if (operations.length > 0) {
      const bulkResult = await Graph.bulkWrite(operations, { ordered: false });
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
      message: 'Bulk graph operation completed',
    });
  } catch (error) {
    console.error('Error in bulk graph upsert:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error performing bulk graph operation',
    });
  }
};
