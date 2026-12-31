const broadcastHandlers = (() => {
  const exports = {};
  const { TVBroadcast } = require('../../../models/football/events/channels.model');
const { FootballMatch: Match } = require('../../../models/football/events/event.model');

exports.getTVBroadcastByEventId = async (req, res) => {
  try {
    const { sport_event_id } = req.params;

    const broadcast = await TVBroadcast.findOne({ sport_event_id });

    if (!broadcast) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'TV broadcast not found for this event',
      });
    }

    res.status(200).json({
      code: 1,
      data: broadcast,
      message: 'TV broadcast retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching TV broadcast:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving TV broadcast',
    });
  }
};

exports.getTVBroadcastsByEventIds = async (req, res) => {
  try {
    const { sport_event_ids } = req.body;

    if (!sport_event_ids || !Array.isArray(sport_event_ids)) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'sport_event_ids must be an array',
      });
    }

    const broadcasts = await TVBroadcast.find({
      sport_event_id: { $in: sport_event_ids },
    });

    res.status(200).json({
      code: 1,
      data: broadcasts,
      message: 'TV broadcasts retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching TV broadcasts by event ids:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving TV broadcasts',
    });
  }
};

exports.upsertTVBroadcast = async (req, res) => {
  try {
    const { sport_event_id } = req.body;

    if (!sport_event_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'sport_event_id is required',
      });
    }

    const existingBroadcast = await TVBroadcast.findOne({ sport_event_id });

    let result;
    if (existingBroadcast) {
      result = await TVBroadcast.findOneAndUpdate(
        { sport_event_id },
        req.body,
        {
          new: true,
          runValidators: true,
          upsert: false,
        }
      );
    } else {
      result = new TVBroadcast(req.body);
      await result.save();
    }

    res.status(200).json({
      code: 1,
      data: result,
      message: existingBroadcast
        ? 'TV broadcast updated successfully'
        : 'TV broadcast created successfully',
    });
  } catch (error) {
    console.error('Error upserting TV broadcast:', error);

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
      message: 'Error saving TV broadcast',
    });
  }
};

exports.createTVBroadcast = async (req, res) => {
  try {
    const { sport_event_id } = req.body;

    if (!sport_event_id) {
      return res.status(400).json({
        code: 0,
        data: null,
        message: 'sport_event_id is required',
      });
    }

    const existing = await TVBroadcast.findOne({ sport_event_id });
    if (existing) {
      return res.status(409).json({
        code: 0,
        data: null,
        message: 'TV broadcast already exists for this event',
      });
    }

    const broadcast = new TVBroadcast(req.body);
    await broadcast.save();

    res.status(201).json({
      code: 1,
      data: broadcast,
      message: 'TV broadcast created successfully',
    });
  } catch (error) {
    console.error('Error creating TV broadcast:', error);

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
      message: 'Error creating TV broadcast',
    });
  }
};

exports.updateTVBroadcast = async (req, res) => {
  try {
    const { sport_event_id } = req.params;

    const broadcast = await TVBroadcast.findOneAndUpdate(
      { sport_event_id },
      req.body,
      {
        new: true,
        runValidators: true,
        upsert: false,
      }
    );

    if (!broadcast) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'TV broadcast not found for this event',
      });
    }

    res.status(200).json({
      code: 1,
      data: broadcast,
      message: 'TV broadcast updated successfully',
    });
  } catch (error) {
    console.error('Error updating TV broadcast:', error);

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
      message: 'Error updating TV broadcast',
    });
  }
};

exports.deleteTVBroadcast = async (req, res) => {
  try {
    const { sport_event_id } = req.params;

    const broadcast = await TVBroadcast.findOneAndDelete({ sport_event_id });

    if (!broadcast) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'TV broadcast not found for this event',
      });
    }

    res.status(200).json({
      code: 1,
      data: null,
      message: 'TV broadcast deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting TV broadcast:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error deleting TV broadcast',
    });
  }
};

exports.getBroadcastsByCountry = async (req, res) => {
  try {
    const { countryCode } = req.params;
    const { date } = req.query;

    let matchQuery = {};

    if (date) {
      const dateObj = new Date(date);
      const startTimestamp = Math.floor(dateObj.getTime() / 1000);
      const endTimestamp = startTimestamp + 86400;

      matchQuery.startTimestamp = {
        $gte: startTimestamp,
        $lt: endTimestamp,
      };
    }

    const matches = await Match.find(matchQuery);
    const eventIds = matches.map((match) => match.id);

    const broadcasts = await TVBroadcast.find({
      sport_event_id: { $in: eventIds },
      [`broadcast_by_country.${countryCode}`]: { $exists: true, $ne: [] },
    });

    const enrichedBroadcasts = broadcasts.map((broadcast) => {
      const match = matches.find((m) => m.id === broadcast.sport_event_id);
      return {
        ...broadcast.toObject(),
        match_info: match
          ? {
              home_team: match.homeTeam.name,
              away_team: match.awayTeam.name,
              tournament: match.tournament.name,
              start_time: new Date(match.startTimestamp * 1000),
              status: match.status,
            }
          : null,
      };
    });

    res.status(200).json({
      code: 1,
      data: enrichedBroadcasts,
      message: 'Broadcasts by country retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching broadcasts by country:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving broadcasts by country',
    });
  }
};

exports.getBroadcastsByChannel = async (req, res) => {
  try {
    const { channelName } = req.params;
    const { date } = req.query;

    const allBroadcasts = await TVBroadcast.find();

    const filteredBroadcasts = allBroadcasts.filter((broadcast) => {
      for (const [countryCode, channels] of broadcast.broadcast_by_country) {
        if (
          channels &&
          channels.some((channel) =>
            channel.toLowerCase().includes(channelName.toLowerCase())
          )
        ) {
          return true;
        }
      }
      return false;
    });

    const eventIds = filteredBroadcasts.map((b) => b.sport_event_id);

    let matches = [];
    if (date) {
      const dateObj = new Date(date);
      const startTimestamp = Math.floor(dateObj.getTime() / 1000);
      const endTimestamp = startTimestamp + 86400;

      matches = await Match.find({
        id: { $in: eventIds },
        startTimestamp: {
          $gte: startTimestamp,
          $lt: endTimestamp,
        },
      });
    } else {
      matches = await Match.find({
        id: { $in: eventIds },
      });
    }

    const enrichedBroadcasts = filteredBroadcasts.map((broadcast) => {
      const match = matches.find((m) => m.id === broadcast.sport_event_id);
      const channelCountries = [];

      for (const [countryCode, channels] of broadcast.broadcast_by_country) {
        if (
          channels &&
          channels.some((channel) =>
            channel.toLowerCase().includes(channelName.toLowerCase())
          )
        ) {
          const matchingChannels = channels.filter((channel) =>
            channel.toLowerCase().includes(channelName.toLowerCase())
          );
          channelCountries.push({
            country_code: countryCode,
            channels: matchingChannels,
          });
        }
      }

      return {
        ...broadcast.toObject(),
        channel_countries: channelCountries,
        match_info: match
          ? {
              home_team: match.homeTeam.name,
              away_team: match.awayTeam.name,
              tournament: match.tournament.name,
              start_time: new Date(match.startTimestamp * 1000),
              status: match.status,
            }
          : null,
      };
    });

    res.status(200).json({
      code: 1,
      data: enrichedBroadcasts,
      message: 'Broadcasts by channel retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching broadcasts by channel:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving broadcasts by channel',
    });
  }
};

exports.getTodayBroadcasts = async (req, res) => {
  try {
    const { countryCode } = req.query;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const startTimestamp = Math.floor(today.getTime() / 1000);
    const endTimestamp = Math.floor(tomorrow.getTime() / 1000);

    const matches = await Match.find({
      startTimestamp: {
        $gte: startTimestamp,
        $lt: endTimestamp,
      },
    });

    const eventIds = matches.map((match) => match.id);

    let broadcastQuery = { sport_event_id: { $in: eventIds } };

    if (countryCode) {
      broadcastQuery[`broadcast_by_country.${countryCode}`] = {
        $exists: true,
        $ne: [],
      };
    }

    const broadcasts = await TVBroadcast.find(broadcastQuery);

    const groupedByCountry = {};

    broadcasts.forEach((broadcast) => {
      for (const [countryCode, channels] of broadcast.broadcast_by_country) {
        if (channels && channels.length > 0) {
          if (!groupedByCountry[countryCode]) {
            groupedByCountry[countryCode] = [];
          }

          const match = matches.find((m) => m.id === broadcast.sport_event_id);

          groupedByCountry[countryCode].push({
            match_id: broadcast.sport_event_id,
            channels: channels,
            match_info: match
              ? {
                  home_team: match.homeTeam.name,
                  away_team: match.awayTeam.name,
                  tournament: match.tournament.name,
                  start_time: new Date(match.startTimestamp * 1000),
                  status: match.status,
                }
              : null,
          });
        }
      }
    });

    res.status(200).json({
      code: 1,
      data: {
        total_matches: matches.length,
        total_broadcasts: broadcasts.length,
        countries_with_broadcasts: Object.keys(groupedByCountry).length,
        broadcasts_by_country: groupedByCountry,
      },
      message: 'Today broadcasts retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching today broadcasts:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving today broadcasts',
    });
  }
};

exports.getBroadcastCountries = async (req, res) => {
  try {
    const { sport_event_id } = req.params;

    const broadcast = await TVBroadcast.findOne({ sport_event_id });

    if (!broadcast) {
      return res.status(404).json({
        code: 0,
        data: null,
        message: 'TV broadcast not found for this event',
      });
    }

    const countries = [];

    for (const [countryCode, channels] of broadcast.broadcast_by_country) {
      if (channels && channels.length > 0) {
        const countryInfo = broadcast.countries_list?.find(
          (c) => c.code === countryCode
        );

        countries.push({
          code: countryCode,
          name: countryInfo ? countryInfo.name : countryCode,
          channels: channels,
          channel_count: channels.length,
        });
      }
    }

    countries.sort((a, b) => a.name.localeCompare(b.name));

    res.status(200).json({
      code: 1,
      data: {
        total_countries: countries.length,
        countries: countries,
      },
      message: 'Broadcast countries retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching broadcast countries:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving broadcast countries',
    });
  }
};

exports.getMatchesByBroadcastAvailability = async (req, res) => {
  try {
    const { countryCode } = req.query;
    const { date, limit = 50 } = req.query;

    let matchQuery = {};

    if (date) {
      const dateObj = new Date(date);
      const startTimestamp = Math.floor(dateObj.getTime() / 1000);
      const endTimestamp = startTimestamp + 86400;

      matchQuery.startTimestamp = {
        $gte: startTimestamp,
        $lt: endTimestamp,
      };
    }

    const matches = await Match.find(matchQuery).limit(parseInt(limit));
    const eventIds = matches.map((match) => match.id);

    let broadcastQuery = { sport_event_id: { $in: eventIds } };

    if (countryCode) {
      broadcastQuery[`broadcast_by_country.${countryCode}`] = {
        $exists: true,
        $ne: [],
      };
    }

    const broadcasts = await TVBroadcast.find(broadcastQuery);

    const broadcastEventIds = broadcasts.map((b) => b.sport_event_id);

    const matchesWithBroadcastInfo = matches.map((match) => {
      const hasBroadcast = broadcastEventIds.includes(match.id);
      const broadcast = broadcasts.find((b) => b.sport_event_id === match.id);

      let availableCountries = [];
      if (broadcast) {
        for (const [code, channels] of broadcast.broadcast_by_country) {
          if (channels && channels.length > 0) {
            const countryInfo = broadcast.countries_list?.find(
              (c) => c.code === code
            );
            availableCountries.push({
              code: code,
              name: countryInfo ? countryInfo.name : code,
              channel_count: channels.length,
            });
          }
        }
      }

      return {
        match_id: match.id,
        home_team: match.homeTeam.name,
        away_team: match.awayTeam.name,
        tournament: match.tournament.name,
        start_time: new Date(match.startTimestamp * 1000),
        status: match.status,
        has_broadcast: hasBroadcast,
        available_countries: availableCountries,
        available_country_count: availableCountries.length,
      };
    });

    matchesWithBroadcastInfo.sort((a, b) => {
      if (a.has_broadcast === b.has_broadcast) {
        return a.start_time - b.start_time;
      }
      return b.has_broadcast - a.has_broadcast;
    });

    const stats = {
      total_matches: matches.length,
      matches_with_broadcast: matchesWithBroadcastInfo.filter(
        (m) => m.has_broadcast
      ).length,
      matches_without_broadcast: matchesWithBroadcastInfo.filter(
        (m) => !m.has_broadcast
      ).length,
      total_available_countries: new Set(
        matchesWithBroadcastInfo.flatMap((m) =>
          m.available_countries.map((c) => c.code)
        )
      ).size,
    };

    res.status(200).json({
      code: 1,
      data: {
        statistics: stats,
        matches: matchesWithBroadcastInfo,
      },
      message: 'Matches by broadcast availability retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching matches by broadcast availability:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving matches by broadcast availability',
    });
  }
};

exports.getBroadcastStats = async (req, res) => {
  try {
    const allBroadcasts = await TVBroadcast.find();

    const stats = {
      total_events: allBroadcasts.length,
      countries_coverage: {},
      popular_channels: {},
      events_by_channel_count: {},
    };

    allBroadcasts.forEach((broadcast) => {
      let countryCount = 0;

      for (const [countryCode, channels] of broadcast.broadcast_by_country) {
        if (channels && channels.length > 0) {
          countryCount++;

          if (!stats.countries_coverage[countryCode]) {
            stats.countries_coverage[countryCode] = 0;
          }
          stats.countries_coverage[countryCode]++;

          channels.forEach((channel) => {
            if (!stats.popular_channels[channel]) {
              stats.popular_channels[channel] = 0;
            }
            stats.popular_channels[channel]++;
          });
        }
      }

      if (!stats.events_by_channel_count[countryCount]) {
        stats.events_by_channel_count[countryCount] = 0;
      }
      stats.events_by_channel_count[countryCount]++;
    });

    const topCountries = Object.entries(stats.countries_coverage)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([code, count]) => ({ code, count }));

    const topChannels = Object.entries(stats.popular_channels)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    res.status(200).json({
      code: 1,
      data: {
        general_stats: {
          total_events_broadcasted: stats.total_events,
          unique_countries: Object.keys(stats.countries_coverage).length,
          unique_channels: Object.keys(stats.popular_channels).length,
          average_countries_per_event: parseFloat(
            (
              Object.values(stats.countries_coverage).reduce(
                (a, b) => a + b,
                0
              ) / stats.total_events
            ).toFixed(2)
          ),
        },
        top_countries: topCountries,
        top_channels: topChannels,
        events_distribution: stats.events_by_channel_count,
      },
      message: 'Broadcast statistics retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching broadcast stats:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error retrieving broadcast statistics',
    });
  }
};

exports.searchBroadcasts = async (req, res) => {
  try {
    const { country, channel, tournament } = req.query;
    const { limit = 50 } = req.query;

    const allBroadcasts = await TVBroadcast.find();

    let filteredBroadcasts = allBroadcasts;

    if (country) {
      filteredBroadcasts = filteredBroadcasts.filter((broadcast) => {
        for (const [countryCode, channels] of broadcast.broadcast_by_country) {
          if (channels && channels.length > 0) {
            const countryInfo = broadcast.countries_list?.find(
              (c) => c.code === countryCode
            );
            const countryName = countryInfo
              ? countryInfo.name.toLowerCase()
              : countryCode.toLowerCase();
            if (countryName.includes(country.toLowerCase())) {
              return true;
            }
          }
        }
        return false;
      });
    }

    if (channel) {
      filteredBroadcasts = filteredBroadcasts.filter((broadcast) => {
        for (const [countryCode, channels] of broadcast.broadcast_by_country) {
          if (
            channels &&
            channels.some((c) =>
              c.toLowerCase().includes(channel.toLowerCase())
            )
          ) {
            return true;
          }
        }
        return false;
      });
    }

    const eventIds = filteredBroadcasts.map((b) => b.sport_event_id);

    let matches = [];
    if (tournament) {
      matches = await Match.find({
        id: { $in: eventIds },
        'tournament.name': { $regex: tournament, $options: 'i' },
      });
    } else {
      matches = await Match.find({
        id: { $in: eventIds },
      });
    }

    const filteredEventIds = matches.map((m) => m.id);
    filteredBroadcasts = filteredBroadcasts.filter((b) =>
      filteredEventIds.includes(b.sport_event_id)
    );

    const enrichedBroadcasts = filteredBroadcasts
      .slice(0, parseInt(limit))
      .map((broadcast) => {
        const match = matches.find((m) => m.id === broadcast.sport_event_id);

        const broadcastInfo = {
          match_id: broadcast.sport_event_id,
          home_team: match ? match.homeTeam.name : null,
          away_team: match ? match.awayTeam.name : null,
          tournament: match ? match.tournament.name : null,
          start_time: match ? new Date(match.startTimestamp * 1000) : null,
          broadcast_countries: [],
        };

        for (const [countryCode, channels] of broadcast.broadcast_by_country) {
          if (channels && channels.length > 0) {
            const countryInfo = broadcast.countries_list?.find(
              (c) => c.code === countryCode
            );
            broadcastInfo.broadcast_countries.push({
              code: countryCode,
              name: countryInfo ? countryInfo.name : countryCode,
              channels: channels,
            });
          }
        }

        return broadcastInfo;
      });

    res.status(200).json({
      code: 1,
      data: enrichedBroadcasts,
      message: 'Broadcasts search completed',
    });
  } catch (error) {
    console.error('Error searching broadcasts:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error searching broadcasts',
    });
  }
};

exports.bulkUpsertTVBroadcasts = async (req, res) => {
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
      if (!record.sport_event_id) {
        errors.push({ record, error: 'sport_event_id is required' });
        continue;
      }

      operations.push({
        updateOne: {
          filter: { sport_event_id: record.sport_event_id },
          update: { $set: record },
          upsert: true,
        },
      });
    }

    if (operations.length > 0) {
      const bulkResult = await TVBroadcast.bulkWrite(operations, {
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
      message: 'Bulk TV broadcasts operation completed',
    });
  } catch (error) {
    console.error('Error in bulk TV broadcasts upsert:', error);
    res.status(500).json({
      code: 0,
      data: null,
      message: 'Error performing bulk TV broadcasts operation',
    });
  }
};

  return exports;
})();

const channelHandlers = (() => {
  const exports = {};
  const { Channel, EventChannel } = require('../../../models/football/events/channels.model');

const createChannel = async (req, res) => {
  try {
    const channel = new Channel(req.body);
    await channel.save();
    res.status(201).json(channel);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const createMultipleChannels = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res
        .status(400)
        .json({ error: 'Request body must be an array of channels' });
    }
    const channels = await Channel.insertMany(req.body, { ordered: false });
    res.status(201).json(channels);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const channel = await Channel.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    res.json(channel);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const channel = await Channel.findByIdAndDelete(id);
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    await EventChannel.deleteMany({ channel_id: channel.channel_id });
    res.json({ message: 'Channel and associated events deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getSingleChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const channel = await Channel.findById(id);
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    res.json(channel);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAllChannels = async (req, res) => {
  try {
    const channels = await Channel.find({});
    res.json(channels);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getChannelsByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const channels = await Channel.find({
      country_availability: country,
    });
    res.json(channels);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getChannelEventLineup = async (req, res) => {
  try {
    const { channelId } = req.params;
    const events = await EventChannel.find({ channel_id: parseInt(channelId) })
      .sort({ start_time: 1 })
      .populate('match_id', 'home_team_name away_team_name competition_name');
    res.json(events);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getChannelLineupByDate = async (req, res) => {
  try {
    const { channelId, date } = req.params;
    const startDate = new Date(`${date}T00:00:00.000Z`);
    const endDate = new Date(`${date}T23:59:59.999Z`);

    const events = await EventChannel.find({
      channel_id: parseInt(channelId),
      start_time: {
        $gte: startDate,
        $lte: endDate,
      },
    })
      .sort({ start_time: 1 })
      .populate(
        'match_id',
        'home_team_name away_team_name competition_name startTimestamp'
      );

    res.json(events);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getChannelsByMatchEvent = async (req, res) => {
  try {
    const { matchId } = req.params;
    const eventChannels = await EventChannel.find({
      match_id: matchId,
    }).populate('channel_id', 'channel_name channel_image_url type');
    res.json(eventChannels);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const addChannelToMatchEvent = async (req, res) => {
  try {
    const eventChannel = new EventChannel(req.body);
    await eventChannel.save();

    const populatedEvent = await EventChannel.findById(eventChannel._id)
      .populate('channel_id', 'channel_name channel_image_url type')
      .populate('match_id', 'home_team_name away_team_name competition_name');

    res.status(201).json(populatedEvent);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const addMultipleChannelsToMatchEvent = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res
        .status(400)
        .json({ error: 'Request body must be an array of channel events' });
    }

    const events = await EventChannel.insertMany(req.body, { ordered: false });

    const populatedEvents = await EventChannel.find({
      _id: { $in: events.map((e) => e._id) },
    })
      .populate('channel_id', 'channel_name channel_image_url type')
      .populate('match_id', 'home_team_name away_team_name competition_name');

    res.status(201).json(populatedEvents);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const removeChannelFromMatchEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const eventChannel = await EventChannel.findByIdAndDelete(id);
    if (!eventChannel) {
      return res.status(404).json({ error: 'Event channel not found' });
    }
    res.json({ message: 'Channel removed from match event successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateEventChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const eventChannel = await EventChannel.findByIdAndUpdate(id, req.body, {
      new: true,
    })
      .populate('channel_id', 'channel_name channel_image_url type')
      .populate('match_id', 'home_team_name away_team_name competition_name');

    if (!eventChannel) {
      return res.status(404).json({ error: 'Event channel not found' });
    }
    res.json(eventChannel);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const searchChannels = async (req, res) => {
  try {
    const { query } = req.params;
    const channels = await Channel.find({
      $or: [
        { channel_name: { $regex: query, $options: 'i' } },
        { type: { $regex: query, $options: 'i' } },
      ],
    }).limit(20);
    res.json(channels);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getLiveEventsByChannel = async (req, res) => {
  try {
    const { channelId } = req.params;
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

    const liveEvents = await EventChannel.find({
      channel_id: parseInt(channelId),
      start_time: { $lte: oneHourLater },
      end_time: { $gte: oneHourAgo },
      is_live: true,
    })
      .populate(
        'match_id',
        'home_team_name away_team_name competition_name homeScore_current awayScore_current status_type'
      )
      .sort({ start_time: 1 });

    res.json(liveEvents);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getUpcomingEventsByChannel = async (req, res) => {
  try {
    const { channelId } = req.params;
    const { limit = 10 } = req.query;
    const now = new Date();

    const upcomingEvents = await EventChannel.find({
      channel_id: parseInt(channelId),
      start_time: { $gt: now },
    })
      .populate(
        'match_id',
        'home_team_name away_team_name competition_name startTimestamp'
      )
      .sort({ start_time: 1 })
      .limit(parseInt(limit));

    res.json(upcomingEvents);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

return {
  createChannel,
  createMultipleChannels,
  updateChannel,
  deleteChannel,
  getSingleChannel,
  getAllChannels,
  getChannelsByCountry,
  getChannelEventLineup,
  getChannelLineupByDate,
  getChannelsByMatchEvent,
  addChannelToMatchEvent,
  addMultipleChannelsToMatchEvent,
  removeChannelFromMatchEvent,
  updateEventChannel,
  searchChannels,
  getLiveEventsByChannel,
  getUpcomingEventsByChannel,
};
})();

module.exports = { ...broadcastHandlers, ...channelHandlers };
