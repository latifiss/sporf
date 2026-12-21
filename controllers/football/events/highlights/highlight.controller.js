const Highlight = require('../../../../models/football/events/highlights/highlights.model');

exports.getHighlightById = async (req, res) => {
  try {
    const { id } = req.params;

    const highlight = await Highlight.findById(id);

    if (!highlight) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Highlight not found',
      });
    }

    res.status(200).json({
      code: 1,
      data: highlight,
      message: 'Highlight retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching highlight:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving highlight',
    });
  }
};

exports.getHighlightsByEventId = async (req, res) => {
  try {
    const { sport_event_id } = req.params;

    const highlights = await Highlight.find({ sport_event_id });

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Highlights retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching highlights by event:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving highlights',
    });
  }
};

exports.getHighlightsByEventIds = async (req, res) => {
  try {
    const { sport_event_ids } = req.body;

    if (!sport_event_ids || !Array.isArray(sport_event_ids)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'sport_event_ids must be an array',
      });
    }

    const highlights = await Highlight.find({
      sport_event_id: { $in: sport_event_ids },
    });

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Highlights retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching highlights by event ids:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving highlights',
    });
  }
};

exports.upsertHighlight = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'id is required',
      });
    }

    const existingHighlight = await Highlight.findById(id);

    let result;
    if (existingHighlight) {
      result = await Highlight.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true,
        upsert: false,
      });
    } else {
      result = new Highlight(req.body);
      await result.save();
    }

    res.status(200).json({
      code: 1,
      data: result,
      message: existingHighlight
        ? 'Highlight updated successfully'
        : 'Highlight created successfully',
    });
  } catch (error) {
    console.error('Error upserting highlight:', error);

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
        message: 'Duplicate highlight ID',
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error saving highlight',
    });
  }
};

exports.createHighlight = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'id is required',
      });
    }

    const existing = await Highlight.findById(id);
    if (existing) {
      return res.status(409).json({
        code: 0,
        data: null,
        message: 'Highlight with this ID already exists',
      });
    }

    const highlight = new Highlight(req.body);
    await highlight.save();

    res.status(201).json({
      code: 1,
      data: highlight,
      message: 'Highlight created successfully',
    });
  } catch (error) {
    console.error('Error creating highlight:', error);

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
        message: 'Duplicate highlight ID',
      });
    }

    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error creating highlight',
    });
  }
};

exports.updateHighlight = async (req, res) => {
  try {
    const { id } = req.params;

    const highlight = await Highlight.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
      upsert: false,
    });

    if (!highlight) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Highlight not found',
      });
    }

    res.status(200).json({
      code: 1,
      data: highlight,
      message: 'Highlight updated successfully',
    });
  } catch (error) {
    console.error('Error updating highlight:', error);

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
      message: 'Error updating highlight',
    });
  }
};

exports.deleteHighlight = async (req, res) => {
  try {
    const { id } = req.params;

    const highlight = await Highlight.findByIdAndDelete(id);

    if (!highlight) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'Highlight not found',
      });
    }

    res.status(200).json({
      code: 1,
      data: null,
      message: 'Highlight deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting highlight:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error deleting highlight',
    });
  }
};

exports.searchHighlights = async (req, res) => {
  try {
    const { query, team, competition, locale } = req.query;
    let searchQuery = {};

    if (query) {
      searchQuery.$or = [
        { title: { $regex: query, $options: 'i' } },
        { subtitle: { $regex: query, $options: 'i' } },
      ];
    }

    if (team) {
      searchQuery.title = { $regex: team, $options: 'i' };
    }

    if (competition) {
      searchQuery.title = { $regex: competition, $options: 'i' };
    }

    if (locale) {
      searchQuery.locale = locale;
    }

    const highlights = await Highlight.find(searchQuery);

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Highlights search completed',
    });
  } catch (error) {
    console.error('Error searching highlights:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error searching highlights',
    });
  }
};

exports.getRecentHighlights = async (req, res) => {
  try {
    const { limit = 20, days = 7 } = req.query;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));

    const highlights = await Highlight.find({
      createdAt: { $gte: cutoffDate },
    })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Recent highlights retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting recent highlights:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving recent highlights',
    });
  }
};

exports.getHighlightsByTeam = async (req, res) => {
  try {
    const { team } = req.params;

    const highlights = await Highlight.find({
      $or: [
        { title: { $regex: team, $options: 'i' } },
        { subtitle: { $regex: team, $options: 'i' } },
      ],
    });

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Team highlights retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting team highlights:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving team highlights',
    });
  }
};

exports.getHighlightsByLocale = async (req, res) => {
  try {
    const { locale } = req.params;

    const highlights = await Highlight.find({ locale });

    res.status(200).json({
      code: 1,
      data: highlights,
      message: 'Locale highlights retrieved successfully',
    });
  } catch (error) {
    console.error('Error getting locale highlights:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving locale highlights',
    });
  }
};

exports.bulkUpsertHighlights = async (req, res) => {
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
      if (!record.id) {
        errors.push({ record, error: 'id is required' });
        continue;
      }

      operations.push({
        updateOne: {
          filter: { _id: record.id },
          update: { $set: record },
          upsert: true,
        },
      });
    }

    if (operations.length > 0) {
      const bulkResult = await Highlight.bulkWrite(operations, {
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
      message: 'Bulk highlight operation completed',
    });
  } catch (error) {
    console.error('Error in bulk highlight upsert:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error performing bulk highlight operation',
    });
  }
};
