'use strict';

module.exports = {
  players: require('./players'),
  teams: require('./teams'),
  events: require('./events'),
  competitions: {
    competition: require('./competitions/competition.model'),
    standings: require('./competitions/standing.model'),
    statistics: require('./competitions/statistics.model'),
    history: require('./competitions/history.model'),
  }
};
