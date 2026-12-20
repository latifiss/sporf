function mapEventToMatch(event = {}, existing = {}) {
  const startTimestamp = event.startTimestamp != null
    ? Number(event.startTimestamp)
    : existing.startTimestamp == null
      ? null
      : Number(existing.startTimestamp);

  if (startTimestamp !== null && (!Number.isFinite(startTimestamp) || startTimestamp < 0)) {
    throw new TypeError('Provider returned an invalid match start timestamp');
  }

  const finalResultOnly = event.lineup === 0
    ? false
    : event.lineup != null
      ? true
      : existing.finalResultOnly ?? false;

  return {
    competition_name:
      event.tournament?.name ??
      event.tournament?.uniqueTournament?.name ??
      existing.competition_name ??
      '',
    competition_id: existing.competition_id ?? null,
    round: event.roundInfo?.round?.toString() ?? existing.round ?? '',
    status_code: event.status?.code ?? existing.status_code ?? 0,
    status_description: event.status?.description ?? existing.status_description ?? 'not_started',
    status_type: event.status?.type ?? existing.status_type ?? 'not_started',
    winner_code: event.roundInfo?.winnerCode ?? event.winnerCode ?? existing.winner_code ?? null,
    venue_name: event.venue?.stadium?.name ?? existing.venue_name ?? '',
    venue_city: event.venue?.city?.name ?? existing.venue_city ?? '',
    venue_country: event.venue?.country?.name ?? existing.venue_country ?? '',
    home_team_name: event.homeTeam?.name ?? existing.home_team_name ?? '',
    away_team_name: event.awayTeam?.name ?? existing.away_team_name ?? '',
    home_team_id: existing.home_team_id ?? null,
    away_team_id: existing.away_team_id ?? null,
    homeScore_current: event.homeScore?.current ?? existing.homeScore_current ?? null,
    homeScore_period1: event.homeScore?.period1 ?? existing.homeScore_period1 ?? null,
    homeScore_period2: event.homeScore?.period2 ?? existing.homeScore_period2 ?? null,
    homeScore_period3: event.homeScore?.period3 ?? existing.homeScore_period3 ?? null,
    homeScore_period4: event.homeScore?.period4 ?? existing.homeScore_period4 ?? null,
    homeScore_penalties: event.homeScore?.penalty_score ?? existing.homeScore_penalties ?? null,
    homeScore_normaltime: event.homeScore?.ft_score_only ?? existing.homeScore_normaltime ?? null,
    awayScore_current: event.awayScore?.current ?? existing.awayScore_current ?? null,
    awayScore_period1: event.awayScore?.period1 ?? existing.awayScore_period1 ?? null,
    awayScore_period2: event.awayScore?.period2 ?? existing.awayScore_period2 ?? null,
    awayScore_period3: event.awayScore?.period3 ?? existing.awayScore_period3 ?? null,
    awayScore_period4: event.awayScore?.period4 ?? existing.awayScore_period4 ?? null,
    awayScore_penalties: event.awayScore?.penalty_score ?? existing.awayScore_penalties ?? null,
    awayScore_normaltime: event.awayScore?.ft_score_only ?? existing.awayScore_normaltime ?? null,
    currentPeriodStartTimestamp:
      event.time?.currentPeriodStartTimestamp ?? existing.currentPeriodStartTimestamp ?? null,
    match_id: existing.match_id,
    api_event_id: event.id == null ? existing.api_event_id ?? null : String(event.id),
    startTimestamp,
    slug: event.slug ?? existing.slug ?? '',
    finalResultOnly,
    last_live_scraped_at: Math.floor(Date.now() / 1000),
  };
}

module.exports = { mapEventToMatch };
