function normalizeEvent(raw = {}) {
  const matchId = raw.match_id ?? raw.event_id ?? raw.api_event_id ?? null;
  if (matchId == null || String(matchId).trim() === '') return null;

  const required = ['competition_name', 'home_team_name', 'away_team_name'];
  const missing = required.filter((field) => !String(raw[field] ?? '').trim());
  if (missing.length) {
    throw new TypeError(`Match ${matchId} is missing required fields: ${missing.join(', ')}`);
  }

  const startTimestamp = raw.startTimestamp == null ? null : Number(raw.startTimestamp);
  if (startTimestamp !== null && (!Number.isFinite(startTimestamp) || startTimestamp < 0)) {
    throw new TypeError(`Invalid startTimestamp for match ${matchId}`);
  }

  return {
    competition_name: String(raw.competition_name).trim(),
    competition_id: raw.competition_id ?? null,
    round: raw.round == null ? '' : String(raw.round),
    status_code: raw.status_code ?? 0,
    status_description: raw.status_description || 'not_started',
    status_type: raw.status_type || raw.status || 'not_started',
    winner_code: raw.winner_code ?? raw.winnerCode ?? null,
    venue_name: raw.venue_name || '',
    venue_city: raw.venue_city || '',
    venue_country: raw.venue_country || '',
    home_team_name: String(raw.home_team_name).trim(),
    home_team_id: raw.home_team_id ?? null,
    away_team_name: String(raw.away_team_name).trim(),
    away_team_id: raw.away_team_id ?? null,
    homeScore_current: raw.homeScore_current ?? null,
    homeScore_period1: raw.homeScore_period1 ?? null,
    homeScore_period2: raw.homeScore_period2 ?? null,
    homeScore_period3: raw.homeScore_period3 ?? null,
    homeScore_period4: raw.homeScore_period4 ?? null,
    homeScore_penalties: raw.homeScore_penalties ?? null,
    homeScore_normaltime: raw.homeScore_normaltime ?? null,
    awayScore_current: raw.awayScore_current ?? null,
    awayScore_period1: raw.awayScore_period1 ?? null,
    awayScore_period2: raw.awayScore_period2 ?? null,
    awayScore_period3: raw.awayScore_period3 ?? null,
    awayScore_period4: raw.awayScore_period4 ?? null,
    awayScore_penalties: raw.awayScore_penalties ?? null,
    awayScore_normaltime: raw.awayScore_normaltime ?? null,
    currentPeriodStartTimestamp: raw.currentPeriodStartTimestamp ?? null,
    match_id: String(matchId),
    api_event_id: raw.api_event_id == null ? null : String(raw.api_event_id),
    startTimestamp,
    slug: raw.slug || '',
    finalResultOnly: raw.finalResultOnly === true,
    last_scraped_at: Math.floor(Date.now() / 1000),
  };
}

module.exports = {
  normalizeEvent,
  normalizeMatch: normalizeEvent,
};
