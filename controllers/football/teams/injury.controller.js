const Injury = require('../../../models/football/teams/injury.model');

const createInjury = async (req, res) => {
  try {
    const injury = new Injury(req.body);
    await injury.save();
    res.status(201).json(injury);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateInjury = async (req, res) => {
  try {
    const { id } = req.params;
    const injury = await Injury.findOneAndUpdate({ team_id: id }, req.body, {
      new: true,
      runValidators: true,
    });
    if (!injury) {
      return res.status(404).json({ error: 'Injury data not found' });
    }
    res.json(injury);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getInjuriesByTeamId = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { type, status } = req.query;

    const injury = await Injury.findOne({ team_id: teamId });
    if (!injury || !injury.data || injury.data.length === 0) {
      return res.status(404).json({ error: 'Injury data not found' });
    }

    let injuries = injury.data[0].injury;

    if (type) {
      injuries = injuries.filter((inj) => inj.type === parseInt(type));
    }

    if (status === 'active') {
      const now = Math.floor(Date.now() / 1000);
      injuries = injuries.filter(
        (inj) => inj.end_time === 0 || inj.end_time > now
      );
    } else if (status === 'recovered') {
      const now = Math.floor(Date.now() / 1000);
      injuries = injuries.filter(
        (inj) => inj.end_time > 0 && inj.end_time <= now
      );
    }

    res.json(injuries);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllInjuries = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const injuries = await Injury.find()
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    const total = await Injury.countDocuments();
    res.json({
      injuries,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getActiveInjuries = async (req, res) => {
  try {
    const { teamId } = req.params;
    const injury = await Injury.findOne({ team_id: teamId });
    if (!injury || !injury.data || injury.data.length === 0) {
      return res.status(404).json({ error: 'Injury data not found' });
    }

    const now = Math.floor(Date.now() / 1000);
    const activeInjuries = injury.data[0].injury.filter(
      (inj) => inj.type === 1 && (inj.end_time === 0 || inj.end_time > now)
    );

    res.json(activeInjuries);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getInjuriesByType = async (req, res) => {
  try {
    const { teamId, type } = req.params;
    const injury = await Injury.findOne({ team_id: teamId });
    if (!injury || !injury.data || injury.data.length === 0) {
      return res.status(404).json({ error: 'Injury data not found' });
    }

    const injuriesByType = injury.data[0].injury.filter(
      (inj) => inj.type === parseInt(type)
    );

    res.json(injuriesByType);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getInjurySummary = async (req, res) => {
  try {
    const { teamId } = req.params;
    const injury = await Injury.findOne({ team_id: teamId });
    if (!injury || !injury.data || injury.data.length === 0) {
      return res.status(404).json({ error: 'Injury data not found' });
    }

    const injuries = injury.data[0].injury;
    const now = Math.floor(Date.now() / 1000);

    const summary = {
      totalInjuries: injuries.length,
      activeInjuries: 0,
      recoveredInjuries: 0,
      internationalDuty: 0,
      injuryTypes: {},
      totalMissedMatches: 0,
      playersAffected: new Set(),
      estimatedReturnDates: [],
    };

    injuries.forEach((inj) => {
      summary.playersAffected.add(inj.player_id);
      summary.totalMissedMatches += inj.missed_matches || 0;

      if (inj.type === 1) {
        if (inj.end_time === 0 || inj.end_time > now) {
          summary.activeInjuries++;
        } else {
          summary.recoveredInjuries++;
        }

        if (!summary.injuryTypes[inj.reason]) {
          summary.injuryTypes[inj.reason] = 0;
        }
        summary.injuryTypes[inj.reason]++;

        if (inj.end_time > now) {
          summary.estimatedReturnDates.push({
            player_id: inj.player_id,
            player_name: inj.player ? inj.player.name : 'Unknown',
            return_date: new Date(inj.end_time * 1000)
              .toISOString()
              .split('T')[0],
          });
        }
      } else if (inj.type === 2) {
        summary.internationalDuty++;
      }
    });

    summary.playersAffected = Array.from(summary.playersAffected);
    summary.estimatedReturnDates.sort(
      (a, b) => new Date(a.return_date) - new Date(b.return_date)
    );

    res.json(summary);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getInjuredPlayers = async (req, res) => {
  try {
    const { teamId } = req.params;
    const injury = await Injury.findOne({ team_id: teamId });
    if (!injury || !injury.data || injury.data.length === 0) {
      return res.status(404).json({ error: 'Injury data not found' });
    }

    const now = Math.floor(Date.now() / 1000);
    const injuredPlayers = injury.data[0].injury
      .filter(
        (inj) => inj.type === 1 && (inj.end_time === 0 || inj.end_time > now)
      )
      .map((inj) => ({
        player_id: inj.player_id,
        name: inj.player ? inj.player.name : 'Unknown',
        position: inj.player ? inj.player.short_name : 'Unknown',
        injury: inj.reason,
        start_date: new Date(inj.start_time * 1000).toISOString().split('T')[0],
        estimated_return:
          inj.end_time > 0
            ? new Date(inj.end_time * 1000).toISOString().split('T')[0]
            : 'Unknown',
        missed_matches: inj.missed_matches,
      }));

    res.json(injuredPlayers);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteInjury = async (req, res) => {
  try {
    const { id } = req.params;
    const injury = await Injury.findOneAndDelete({ team_id: id });
    if (!injury) {
      return res.status(404).json({ error: 'Injury data not found' });
    }
    res.json({ message: 'Injury data deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  createInjury,
  updateInjury,
  getInjuriesByTeamId,
  getAllInjuries,
  getActiveInjuries,
  getInjuriesByType,
  getInjurySummary,
  getInjuredPlayers,
  deleteInjury,
};
