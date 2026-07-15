// أنواع بيانات موحّدة تُستخدم بين الخادم والواجهة

export interface TeamBasic {
  id: number;
  name: string;
  country: string | null;
  logo: string;
  founded?: number | null;
  national: boolean;
}

export interface VenueInfo {
  name: string | null;
  city: string | null;
}

export interface FixtureSummary {
  fixtureId: number;
  date: string;
  league: string;
  leagueLogo?: string;
  round: string;
  homeTeam: string;
  homeLogo: string;
  awayTeam: string;
  awayLogo: string;
  homeGoals: number | null;
  awayGoals: number | null;
  status: string;
  venue: VenueInfo;
}

export interface FixtureStats {
  fixtureId: number;
  team: string;
  shotsOnGoal: number | null;
  shotsOffGoal: number | null;
  totalShots: number | null;
  possession: string | null;
  corners: number | null;
  fouls: number | null;
  yellowCards: number | null;
  redCards: number | null;
  offsides: number | null;
  passesAccuracy: string | null;
}

export interface StandingRow {
  rank: number;
  teamId: number;
  teamName: string;
  logo: string;
  points: number;
  played: number;
  win: number;
  draw: number;
  lose: number;
  goalsFor: number;
  goalsAgainst: number;
  goalsDiff: number;
  form: string | null;
  leagueName: string;
  leagueLogo?: string;
  season: number;
}

export interface InjuryItem {
  playerName: string;
  playerPhoto?: string;
  type: string;
  reason: string;
  fixtureDate: string | null;
}

export interface TopScorerItem {
  playerName: string;
  playerPhoto?: string;
  teamName: string;
  goals: number;
  assists: number | null;
  appearances: number;
}

export interface SquadPlayer {
  id: number;
  name: string;
  age: number | null;
  number: number | null;
  position: string | null;
  photo?: string;
}

export interface GoalAverages {
  scoredHome: number;
  scoredAway: number;
  scoredTotal: number;
  concededHome: number;
  concededAway: number;
  concededTotal: number;
  cleanSheets: number;
  failedToScore: number;
  matchesPlayed: number;
}

export interface CardsCornersSummary {
  avgYellowCards: number;
  avgRedCards: number;
  avgCorners: number;
  avgFouls: number;
  avgPossession: number | null;
  sampleSize: number;
}

export interface TeamProfile {
  team: TeamBasic;
  league: { id: number; name: string; season: number; logo?: string } | null;
  standing: StandingRow | null;
  last10: FixtureSummary[];
  last5: FixtureSummary[];
  goalAverages: GoalAverages | null;
  injuries: InjuryItem[];
  topScorers: TopScorerItem[];
  squad: SquadPlayer[];
  cardsCorners: CardsCornersSummary | null;
}

export interface HeadToHeadFixture extends FixtureSummary {
  winner: "home" | "away" | "draw" | null;
}

export interface Prediction {
  homeWinProbability: number;
  drawProbability: number;
  awayWinProbability: number;
  expectedGoalsHome: number;
  expectedGoalsAway: number;
  expectedTotalGoals: number;
  bttsYesProbability: number;
  over25Probability: number;
  under25Probability: number;
  mostLikelyScoreline: string;
  confidence: {
    overall: "منخفضة" | "متوسطة" | "عالية";
    reasoning: string;
  };
  apiFootballComparison?: {
    homeWinPercent: string | null;
    drawPercent: string | null;
    awayWinPercent: string | null;
    advice: string | null;
  } | null;
}

export interface MatchAnalysisReport {
  strengths: { team1: string[]; team2: string[] };
  weaknesses: { team1: string[]; team2: string[] };
  attackAnalysis: string;
  defenseAnalysis: string;
  tacticalAnalysis: string;
  comparisonSummary: string;
  overallSummary: string;
}

export interface MatchAnalysisResponse {
  team1: TeamProfile;
  team2: TeamProfile;
  headToHead: HeadToHeadFixture[];
  prediction: Prediction;
  report: MatchAnalysisReport;
  generatedAt: string;
}
