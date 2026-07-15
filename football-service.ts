import { apiFootballGet } from "@/lib/api-football";
import { average, round1 } from "@/lib/utils";
import type {
  TeamBasic,
  TeamProfile,
  FixtureSummary,
  StandingRow,
  InjuryItem,
  TopScorerItem,
  SquadPlayer,
  GoalAverages,
  CardsCornersSummary,
  HeadToHeadFixture,
} from "@/types/football";

const CURRENT_SEASON = new Date().getMonth() >= 6 ? new Date().getFullYear() : new Date().getFullYear() - 1;

/* ------------------------------ البحث عن فريق ------------------------------ */

interface ApiTeamSearchItem {
  team: {
    id: number;
    name: string;
    country: string | null;
    logo: string;
    founded: number | null;
    national: boolean;
  };
  venue: { name: string | null; city: string | null };
}

export async function searchTeam(name: string): Promise<ApiTeamSearchItem[]> {
  return apiFootballGet<ApiTeamSearchItem[]>("/teams", { search: name });
}

async function findBestTeamMatch(name: string): Promise<ApiTeamSearchItem> {
  const results = await searchTeam(name);
  if (!results || results.length === 0) {
    throw new Error(`لم يتم العثور على أي فريق أو منتخب باسم "${name}"`);
  }
  // نفضّل تطابقًا دقيقًا مع الاسم المُدخل إن وُجد
  const exact = results.find(
    (r) => r.team.name.toLowerCase().trim() === name.toLowerCase().trim()
  );
  return exact ?? results[0];
}

/* --------------------------------- الدوري -------------------------------- */

interface ApiLeagueItem {
  league: { id: number; name: string; type: string; logo: string };
  country: { name: string };
  seasons: { year: number; current: boolean }[];
}

async function findCurrentLeague(teamId: number) {
  const leagues = await apiFootballGet<ApiLeagueItem[]>("/leagues", {
    team: teamId,
    current: "true",
  });

  if (!leagues || leagues.length === 0) return null;

  // نفضّل الدوري المحلي (type=League) على الكؤوس، لأنه يحتوي على ترتيب فرق كامل
  const domestic = leagues.find((l) => l.league.type === "League") ?? leagues[0];
  const season = domestic.seasons.find((s) => s.current)?.year ?? CURRENT_SEASON;

  return {
    id: domestic.league.id,
    name: domestic.league.name,
    logo: domestic.league.logo,
    season,
  };
}

/* -------------------------------- الترتيب -------------------------------- */

interface ApiStandingRow {
  rank: number;
  team: { id: number; name: string; logo: string };
  points: number;
  goalsDiff: number;
  form: string | null;
  all: {
    played: number;
    win: number;
    draw: number;
    lose: number;
    goals: { for: number; against: number };
  };
}

async function getStandingForTeam(
  leagueId: number,
  season: number,
  teamId: number
): Promise<StandingRow | null> {
  try {
    const res = await apiFootballGet<
      { league: { name: string; logo: string; standings: ApiStandingRow[][] } }[]
    >("/standings", { league: leagueId, season });

    if (!res || res.length === 0) return null;
    const groups = res[0].league.standings;
    const flat = groups.flat();
    const row = flat.find((r) => r.team.id === teamId);
    if (!row) return null;

    return {
      rank: row.rank,
      teamId: row.team.id,
      teamName: row.team.name,
      logo: row.team.logo,
      points: row.points,
      played: row.all.played,
      win: row.all.win,
      draw: row.all.draw,
      lose: row.all.lose,
      goalsFor: row.all.goals.for,
      goalsAgainst: row.all.goals.against,
      goalsDiff: row.goalsDiff,
      form: row.form,
      leagueName: res[0].league.name,
      leagueLogo: res[0].league.logo,
      season,
    };
  } catch {
    return null;
  }
}

/* -------------------------------- المباريات ------------------------------- */

interface ApiFixtureItem {
  fixture: { id: number; date: string; status: { short: string }; venue: { name: string | null; city: string | null } };
  league: { name: string; round: string; logo: string };
  teams: {
    home: { id: number; name: string; logo: string; winner: boolean | null };
    away: { id: number; name: string; logo: string; winner: boolean | null };
  };
  goals: { home: number | null; away: number | null };
}

function mapFixture(f: ApiFixtureItem): FixtureSummary {
  return {
    fixtureId: f.fixture.id,
    date: f.fixture.date,
    league: f.league.name,
    leagueLogo: f.league.logo,
    round: f.league.round,
    homeTeam: f.teams.home.name,
    homeLogo: f.teams.home.logo,
    awayTeam: f.teams.away.name,
    awayLogo: f.teams.away.logo,
    homeGoals: f.goals.home,
    awayGoals: f.goals.away,
    status: f.fixture.status.short,
    venue: { name: f.fixture.venue.name, city: f.fixture.venue.city },
  };
}

async function getRecentFixtures(teamId: number, count: number): Promise<FixtureSummary[]> {
  const res = await apiFootballGet<ApiFixtureItem[]>("/fixtures", { team: teamId, last: count });
  return res
    .map(mapFixture)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/* ------------------------------- الإصابات -------------------------------- */

interface ApiInjuryItem {
  player: { name: string; photo?: string; type: string; reason: string };
  fixture: { date: string | null };
}

async function getInjuries(teamId: number, season: number): Promise<InjuryItem[]> {
  try {
    const res = await apiFootballGet<ApiInjuryItem[]>("/injuries", { team: teamId, season });
    return res.slice(0, 15).map((i) => ({
      playerName: i.player.name,
      playerPhoto: i.player.photo,
      type: i.player.type,
      reason: i.player.reason,
      fixtureDate: i.fixture?.date ?? null,
    }));
  } catch {
    return [];
  }
}

/* ------------------------------ هدافو الدوري ------------------------------ */

interface ApiTopScorerItem {
  player: { name: string; photo?: string };
  statistics: {
    team: { name: string };
    goals: { total: number | null; assists: number | null };
    games: { appearences: number | null };
  }[];
}

async function getTopScorers(leagueId: number, season: number): Promise<TopScorerItem[]> {
  try {
    const res = await apiFootballGet<ApiTopScorerItem[]>("/players/topscorers", {
      league: leagueId,
      season,
    });
    return res.slice(0, 10).map((p) => ({
      playerName: p.player.name,
      playerPhoto: p.player.photo,
      teamName: p.statistics[0]?.team.name ?? "",
      goals: p.statistics[0]?.goals.total ?? 0,
      assists: p.statistics[0]?.goals.assists ?? null,
      appearances: p.statistics[0]?.games.appearences ?? 0,
    }));
  } catch {
    return [];
  }
}

/* --------------------------------- التشكيلة ------------------------------- */

interface ApiSquadResponse {
  team: { id: number; name: string };
  players: { id: number; name: string; age: number; number: number | null; position: string; photo?: string }[];
}

async function getSquad(teamId: number): Promise<SquadPlayer[]> {
  try {
    const res = await apiFootballGet<ApiSquadResponse[]>("/players/squads", { team: teamId });
    const players = res[0]?.players ?? [];
    return players.map((p) => ({
      id: p.id,
      name: p.name,
      age: p.age ?? null,
      number: p.number,
      position: p.position,
      photo: p.photo,
    }));
  } catch {
    return [];
  }
}

/* --------------------------- متوسطات الأهداف (إحصائيات الفريق) --------------------------- */

interface ApiTeamStatistics {
  fixtures: { played: { total: number } };
  goals: {
    for: { average: { home: string; away: string; total: string } };
    against: { average: { home: string; away: string; total: string } };
  };
  clean_sheet: { total: number };
  failed_to_score: { total: number };
  cards: {
    yellow: Record<string, { total: number | null }>;
    red: Record<string, { total: number | null }>;
  };
}

async function getTeamStatistics(
  teamId: number,
  leagueId: number,
  season: number
): Promise<{ goalAverages: GoalAverages; avgYellow: number; avgRed: number } | null> {
  try {
    const res = await apiFootballGet<ApiTeamStatistics>("/teams/statistics", {
      team: teamId,
      league: leagueId,
      season,
    });

    if (!res || !res.fixtures) return null;

    const played = res.fixtures.played.total || 1;
    const sumCards = (obj: Record<string, { total: number | null }>) =>
      Object.values(obj).reduce((acc, v) => acc + (v.total ?? 0), 0);

    return {
      goalAverages: {
        scoredHome: parseFloat(res.goals.for.average.home) || 0,
        scoredAway: parseFloat(res.goals.for.average.away) || 0,
        scoredTotal: parseFloat(res.goals.for.average.total) || 0,
        concededHome: parseFloat(res.goals.against.average.home) || 0,
        concededAway: parseFloat(res.goals.against.average.away) || 0,
        concededTotal: parseFloat(res.goals.against.average.total) || 0,
        cleanSheets: res.clean_sheet.total,
        failedToScore: res.failed_to_score.total,
        matchesPlayed: res.fixtures.played.total,
      },
      avgYellow: round1(sumCards(res.cards.yellow) / played),
      avgRed: round1(sumCards(res.cards.red) / played),
    };
  } catch {
    return null;
  }
}

/* --------------------------- إحصائيات المباريات (ركنيات/فوايل) --------------------------- */

interface ApiFixtureStatsItem {
  team: { id: number };
  statistics: { type: string; value: string | number | null }[];
}

async function getCornersAndFoulsFromRecentFixtures(
  teamId: number,
  fixtures: FixtureSummary[]
): Promise<{ avgCorners: number; avgFouls: number; avgPossession: number | null; sample: number } | null> {
  const finished = fixtures.filter((f) => f.status === "FT").slice(0, 5);
  if (finished.length === 0) return null;

  const corners: number[] = [];
  const fouls: number[] = [];
  const possession: number[] = [];

  await Promise.all(
    finished.map(async (f) => {
      try {
        const res = await apiFootballGet<ApiFixtureStatsItem[]>("/fixtures/statistics", {
          fixture: f.fixtureId,
        });
        const teamStats = res.find((r) => r.team.id === teamId);
        if (!teamStats) return;

        const getVal = (type: string) => {
          const stat = teamStats.statistics.find((s) => s.type === type);
          if (!stat || stat.value === null) return null;
          return stat.value;
        };

        const c = getVal("Corner Kicks");
        const fl = getVal("Fouls");
        const pos = getVal("Ball Possession");

        if (typeof c === "number") corners.push(c);
        else if (typeof c === "string" && c) corners.push(parseFloat(c));

        if (typeof fl === "number") fouls.push(fl);
        else if (typeof fl === "string" && fl) fouls.push(parseFloat(fl));

        if (typeof pos === "string" && pos.includes("%")) possession.push(parseFloat(pos));
      } catch {
        // نتجاهل فشل جلب إحصائيات مباراة واحدة دون إيقاف العملية بالكامل
      }
    })
  );

  return {
    avgCorners: round1(average(corners)),
    avgFouls: round1(average(fouls)),
    avgPossession: possession.length ? round1(average(possession)) : null,
    sample: finished.length,
  };
}

/* ------------------------------ الملف الكامل للفريق ------------------------------ */

export async function buildTeamProfile(rawName: string): Promise<TeamProfile> {
  const found = await findBestTeamMatch(rawName);
  const team: TeamBasic = {
    id: found.team.id,
    name: found.team.name,
    country: found.team.country,
    logo: found.team.logo,
    founded: found.team.founded,
    national: found.team.national,
  };

  const league = await findCurrentLeague(team.id);

  const [last10, injuries, squad] = await Promise.all([
    getRecentFixtures(team.id, 10).catch(() => [] as FixtureSummary[]),
    league ? getInjuries(team.id, league.season) : Promise.resolve([] as InjuryItem[]),
    getSquad(team.id),
  ]);

  const last5 = last10.slice(0, 5);

  const [standing, teamStats, topScorers, cardsCornersRaw] = await Promise.all([
    league ? getStandingForTeam(league.id, league.season, team.id) : Promise.resolve(null),
    league ? getTeamStatistics(team.id, league.id, league.season) : Promise.resolve(null),
    league ? getTopScorers(league.id, league.season) : Promise.resolve([] as TopScorerItem[]),
    getCornersAndFoulsFromRecentFixtures(team.id, last10),
  ]);

  const cardsCorners: CardsCornersSummary | null =
    teamStats || cardsCornersRaw
      ? {
          avgYellowCards: teamStats?.avgYellow ?? 0,
          avgRedCards: teamStats?.avgRed ?? 0,
          avgCorners: cardsCornersRaw?.avgCorners ?? 0,
          avgFouls: cardsCornersRaw?.avgFouls ?? 0,
          avgPossession: cardsCornersRaw?.avgPossession ?? null,
          sampleSize: cardsCornersRaw?.sample ?? 0,
        }
      : null;

  return {
    team,
    league,
    standing,
    last10,
    last5,
    goalAverages: teamStats?.goalAverages ?? null,
    injuries,
    topScorers,
    squad,
    cardsCorners,
  };
}

/* -------------------------------- المواجهات المباشرة -------------------------------- */

export async function getHeadToHead(team1Id: number, team2Id: number): Promise<HeadToHeadFixture[]> {
  try {
    const res = await apiFootballGet<ApiFixtureItem[]>("/fixtures/headtohead", {
      h2h: `${team1Id}-${team2Id}`,
      last: 10,
    });

    return res
      .map((f) => {
        const base = mapFixture(f);
        let winner: "home" | "away" | "draw" | null = null;
        if (f.teams.home.winner === true) winner = "home";
        else if (f.teams.away.winner === true) winner = "away";
        else if (f.goals.home !== null && f.goals.away !== null) winner = "draw";
        return { ...base, winner };
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } catch {
    return [];
  }
}
