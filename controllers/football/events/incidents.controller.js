const Incidents = require('../../../models/football/events/eventIncidents.detail.model');

exports.getIncidentsByMatchId = async (req, res) => {
  try {
    const { match_id } = req.params;

    const incidents = await Incidents.findOne({ match_id });

    if (!incidents) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Incidents not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: incidents,
      message: 'Incidents retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching incidents:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving incidents',
    });
  }
};

exports.getIncidentsByMatchIds = async (req, res) => {
  try {
    const { match_ids } = req.body;

    if (!match_ids || !Array.isArray(match_ids)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_ids must be an array',
      });
    }

    const incidents = await Incidents.find({
      match_id: { $in: match_ids },
    });

    res.status(200).json({
      code: 1,
      data: incidents,
      message: 'Incidents retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching incidents by match ids:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving incidents',
    });
  }
};

exports.upsertIncidents = async (req, res) => {
  try {
    const { match_id } = req.body;

    if (!match_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_id is required',
      });
    }

    const existingIncidents = await Incidents.findOne({ match_id });

    let result;
    if (existingIncidents) {
      result = await Incidents.findOneAndUpdate({ match_id }, req.body, {
        new: true,
        runValidators: true,
        upsert: false,
      });
    } else {
      result = new Incidents(req.body);
      await result.save();
    }

    res.status(200).json({
      code: 1,
      data: result,
      message: existingIncidents
        ? 'Incidents updated successfully'
        : 'Incidents created successfully',
    });
  } catch (error) {
    console.error('Error upserting incidents:', error);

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
      message: 'Error saving incidents',
    });
  }
};

exports.createIncidents = async (req, res) => {
  try {
    const { match_id } = req.body;

    if (!match_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'match_id is required',
      });
    }

    const existing = await Incidents.findOne({ match_id });
    if (existing) {
      return res.status(409).json({
        code: 0,
        data: null,
        message: 'Incidents already exist for this match',
      });
    }

    const incidents = new Incidents(req.body);
    await incidents.save();

    res.status(201).json({
      code: 1,
      data: incidents,
      message: 'Incidents created successfully',
    });
  } catch (error) {
    console.error('Error creating incidents:', error);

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
      message: 'Error creating incidents',
    });
  }
};

exports.updateIncidents = async (req, res) => {
  try {
    const { match_id } = req.params;

    const incidents = await Incidents.findOneAndUpdate({ match_id }, req.body, {
      new: true,
      runValidators: true,
      upsert: false,
    });

    if (!incidents) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Incidents not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: incidents,
      message: 'Incidents updated successfully',
    });
  } catch (error) {
    console.error('Error updating incidents:', error);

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
      message: 'Error updating incidents',
    });
  }
};

exports.deleteIncidents = async (req, res) => {
  try {
    const { match_id } = req.params;

    const incidents = await Incidents.findOneAndDelete({ match_id });

    if (!incidents) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Incidents not found for this match',
      });
    }

    res.status(200).json({
      code: 1,
      data: null,
      message: 'Incidents deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting incidents:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error deleting incidents',
    });
  }
};

exports.getMatchTimeline = async (req, res) => {
  try {
    const { match_id } = req.params;

    const incidents = await Incidents.findOne({ match_id });

    if (!incidents) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Incidents not found for this match',
      });
    }

    const timeline = incidents.timeline || [];
    const sortedTimeline = timeline.sort((a, b) => a.time - b.time);

    res.status(200).json({
      code: 1,
      data: sortedTimeline,
      message: 'Match timeline retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting match timeline:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving match timeline',
    });
  }
};

exports.getMatchGoals = async (req, res) => {
  try {
    const { match_id } = req.params;

    const incidents = await Incidents.findOne({ match_id });

    if (!incidents) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Incidents not found for this match',
      });
    }

    const goals = incidents.goals || [];
    const sortedGoals = goals.sort((a, b) => a.time - b.time);

    res.status(200).json({
      code: 1,
      data: sortedGoals,
      message: 'Match goals retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting match goals:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving match goals',
    });
  }
};

exports.getMatchCards = async (req, res) => {
  try {
    const { match_id } = req.params;
    const { cardType } = req.query;

    const incidents = await Incidents.findOne({ match_id });

    if (!incidents) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Incidents not found for this match',
      });
    }

    let cards = incidents.cards || [];

    if (cardType) {
      cards = cards.filter((card) => card.incidentClass === cardType);
    }

    const sortedCards = cards.sort((a, b) => a.time - b.time);

    res.status(200).json({
      code: 1,
      data: sortedCards,
      message: 'Match cards retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting match cards:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving match cards',
    });
  }
};

exports.getMatchSubstitutions = async (req, res) => {
  try {
    const { match_id } = req.params;

    const incidents = await Incidents.findOne({ match_id });

    if (!incidents) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Incidents not found for this match',
      });
    }

    const timeline = incidents.timeline || [];
    const substitutions = timeline.filter(
      (event) => event.incidentType === 'substitution'
    );

    const sortedSubstitutions = substitutions.sort((a, b) => a.time - b.time);

    res.status(200).json({
      code: 1,
      data: sortedSubstitutions,
      message: 'Match substitutions retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting match substitutions:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving match substitutions',
    });
  }
};

exports.getPlayerIncidents = async (req, res) => {
  try {
    const { player_id } = req.params;

    const allIncidents = await Incidents.find();

    const playerIncidents = {
      goals: [],
      assists: [],
      cards: [],
      substitutions_in: [],
      substitutions_out: [],
    };

    allIncidents.forEach((matchIncidents) => {
      const matchId = matchIncidents.match_id;

      if (matchIncidents.timeline) {
        matchIncidents.timeline.forEach((event) => {
          if (event.player && event.player.id === player_id) {
            const incident = {
              match_id: matchId,
              ...event,
            };

            if (event.incidentType === 'goal') {
              playerIncidents.goals.push(incident);
            } else if (event.incidentType === 'card') {
              playerIncidents.cards.push(incident);
            } else if (event.incidentType === 'substitution') {
              if (event.playerOut && event.playerOut.id === player_id) {
                playerIncidents.substitutions_out.push(incident);
              }
            }
          }

          if (event.assist1 && event.assist1.id === player_id) {
            const incident = {
              match_id: matchId,
              ...event,
            };
            playerIncidents.assists.push(incident);
          }

          if (event.playerIn && event.playerIn.id === player_id) {
            const incident = {
              match_id: matchId,
              ...event,
            };
            playerIncidents.substitutions_in.push(incident);
          }
        });
      }
    });

    const stats = {
      total_goals: playerIncidents.goals.length,
      total_assists: playerIncidents.assists.length,
      total_cards: playerIncidents.cards.length,
      yellow_cards: playerIncidents.cards.filter(
        (c) => c.incidentClass === 'yellow'
      ).length,
      red_cards: playerIncidents.cards.filter((c) => c.incidentClass === 'red')
        .length,
      total_substitutions_in: playerIncidents.substitutions_in.length,
      total_substitutions_out: playerIncidents.substitutions_out.length,
      total_matches: new Set([
        ...playerIncidents.goals.map((g) => g.match_id),
        ...playerIncidents.assists.map((a) => a.match_id),
        ...playerIncidents.cards.map((c) => c.match_id),
        ...playerIncidents.substitutions_in.map((s) => s.match_id),
        ...playerIncidents.substitutions_out.map((s) => s.match_id),
      ]).size,
    };

    res.status(200).json({
      code: 1,
      data: {
        incidents: playerIncidents,
        statistics: stats,
      },
      message: 'Player incidents retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting player incidents:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving player incidents',
    });
  }
};

exports.getIncidentsByType = async (req, res) => {
  try {
    const { match_id } = req.params;
    const { type } = req.query;

    const incidents = await Incidents.findOne({ match_id });

    if (!incidents) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Incidents not found for this match',
      });
    }

    let filteredIncidents = [];

    if (type === 'goal') {
      filteredIncidents = incidents.goals || [];
    } else if (type === 'card') {
      filteredIncidents = incidents.cards || [];
    } else if (type === 'corner') {
      filteredIncidents = incidents.corners || [];
    } else if (type === 'substitution') {
      const timeline = incidents.timeline || [];
      filteredIncidents = timeline.filter(
        (event) => event.incidentType === 'substitution'
      );
    } else {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'Invalid incident type. Use: goal, card, corner, substitution',
      });
    }

    const sortedIncidents = filteredIncidents.sort((a, b) => a.time - b.time);

    res.status(200).json({
      code: 1,
      data: sortedIncidents,
      message: `Match ${type}s retrieved successfully`,
    });
  } catch (error) {
    console.error('Error getting incidents by type:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving incidents by type',
    });
  }
};

exports.getMatchSummary = async (req, res) => {
  try {
    const { match_id } = req.params;

    const incidents = await Incidents.findOne({ match_id });

    if (!incidents) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Incidents not found for this match',
      });
    }

    const summary = {
      match_id: incidents.match_id,
      has_event: incidents.has_event,
      from_provider: incidents.from_provider,
      total_events: incidents.timeline ? incidents.timeline.length : 0,
      goals: {
        home: 0,
        away: 0,
        total: 0,
        details: incidents.goals || [],
      },
      cards: {
        yellow: 0,
        red: 0,
        total: 0,
        details: incidents.cards || [],
      },
      corners: {
        home: 0,
        away: 0,
        total: 0,
        details: incidents.corners || [],
      },
      substitutions: 0,
    };

    if (incidents.goals) {
      incidents.goals.forEach((goal) => {
        if (goal.isHome) summary.goals.home++;
        else summary.goals.away++;
        summary.goals.total++;
      });
    }

    if (incidents.cards) {
      incidents.cards.forEach((card) => {
        if (card.incidentClass === 'yellow') summary.cards.yellow++;
        else if (card.incidentClass === 'red') summary.cards.red++;
        summary.cards.total++;
      });
    }

    if (incidents.corners) {
      incidents.corners.forEach((corner) => {
        if (corner.isHome) summary.corners.home++;
        else summary.corners.away++;
        summary.corners.total++;
      });
    }

    if (incidents.timeline) {
      summary.substitutions = incidents.timeline.filter(
        (event) => event.incidentType === 'substitution'
      ).length;
    }

    res.status(200).json({
      code: 1,
      data: summary,
      message: 'Match summary retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting match summary:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving match summary',
    });
  }
};

exports.bulkUpsertIncidents = async (req, res) => {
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
      const bulkResult = await Incidents.bulkWrite(operations, {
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
      message: 'Bulk incidents operation completed',
    });
  } catch (error) {
    console.error('Error in bulk incidents upsert:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error performing bulk incidents operation',
    });
  }
};
