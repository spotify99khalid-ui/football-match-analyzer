import type { TeamProfile, HeadToHeadFixture, Prediction } from "@/types/football";
import { round1 } from "@/lib/utils";

/**
 * محرك التوقعات الاحتمالية
 * يعتمد على نموذج بواسون (Poisson) لتوزيع الأهداف، بالاستناد إلى:
 *  - متوسط الأهداف المسجّلة/المستقبَلة لكل فريق (داخل/خارج الأرض)
 *  - نتائج المواجهات المباشرة الأخيرة
 * التوقعات هنا احتمالية بحتة وليست مضمونة بأي شكل.
 */

const LEAGUE_AVG_GOALS = 1.35; // متوسط تقريبي عام للأهداف في الدوريات الكبرى (مرجع للمعايرة)

function factorial(n: number): number {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

function poissonProbability(lambda: number, k: number): number {
  if (lambda <= 0) lambda = 0.05;
  return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
}

function expectedGoals(team1: TeamProfile, team2: TeamProfile) {
  const t1Attack = team1.goalAverages?.scoredHome || team1.goalAverages?.scoredTotal || 1.1;
  const t1DefenseAgainst = team1.goalAverages?.concededHome || team1.goalAverages?.concededTotal || 1.1;
  const t2Attack = team2.goalAverages?.scoredAway || team2.goalAverages?.scoredTotal || 1.0;
  const t2DefenseAgainst = team2.goalAverages?.concededAway || team2.goalAverages?.concededTotal || 1.2;

  // قوة هجومية/دفاعية نسبية إلى المتوسط العام
  const t1AttackStrength = t1Attack / LEAGUE_AVG_GOALS;
  const t2DefenseStrength = t2DefenseAgainst / LEAGUE_AVG_GOALS;
  const t2AttackStrength = t2Attack / LEAGUE_AVG_GOALS;
  const t1DefenseStrength = t1DefenseAgainst / LEAGUE_AVG_GOALS;

  let xgHome = LEAGUE_AVG_GOALS * t1AttackStrength * t2DefenseStrength;
  let xgAway = LEAGUE_AVG_GOALS * t2AttackStrength * t1DefenseStrength;

  // حدود منطقية لتفادي قيم متطرفة عند نقص البيانات
  xgHome = Math.min(Math.max(xgHome, 0.3), 4.2);
  xgAway = Math.min(Math.max(xgAway, 0.3), 4.2);

  return { xgHome: round1(xgHome), xgAway: round1(xgAway) };
}

function adjustForHeadToHead(
  xgHome: number,
  xgAway: number,
  h2h: HeadToHeadFixture[],
  team1Name: string
) {
  if (h2h.length < 2) return { xgHome, xgAway };

  const recent = h2h.slice(0, 5);
  let team1Goals = 0;
  let team2Goals = 0;
  let count = 0;

  recent.forEach((f) => {
    if (f.homeGoals === null || f.awayGoals === null) return;
    count++;
    if (f.homeTeam === team1Name) {
      team1Goals += f.homeGoals;
      team2Goals += f.awayGoals;
    } else {
      team1Goals += f.awayGoals;
      team2Goals += f.homeGoals;
    }
  });

  if (count === 0) return { xgHome, xgAway };

  const h2hAvgTeam1 = team1Goals / count;
  const h2hAvgTeam2 = team2Goals / count;

  // مزج 75% من النموذج الإحصائي مع 25% من متوسط المواجهات المباشرة
  const blendedHome = round1(xgHome * 0.75 + h2hAvgTeam1 * 0.25);
  const blendedAway = round1(xgAway * 0.75 + h2hAvgTeam2 * 0.25);

  return { xgHome: blendedHome, xgAway: blendedAway };
}

function computeMatchOutcomeProbabilities(xgHome: number, xgAway: number) {
  const maxGoals = 8;
  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;
  let over25 = 0;
  let bttsYes = 0;
  const scoreMatrix: { score: string; prob: number }[] = [];

  for (let h = 0; h <= maxGoals; h++) {
    for (let a = 0; a <= maxGoals; a++) {
      const p = poissonProbability(xgHome, h) * poissonProbability(xgAway, a);
      scoreMatrix.push({ score: `${h}-${a}`, prob: p });
      if (h > a) homeWin += p;
      else if (h < a) awayWin += p;
      else draw += p;
      if (h + a > 2.5) over25 += p;
      if (h > 0 && a > 0) bttsYes += p;
    }
  }

  const total = homeWin + draw + awayWin;
  const mostLikely = scoreMatrix.sort((a, b) => b.prob - a.prob)[0];

  return {
    homeWin: (homeWin / total) * 100,
    draw: (draw / total) * 100,
    awayWin: (awayWin / total) * 100,
    over25: over25 * 100,
    under25: (1 - over25) * 100,
    bttsYes: bttsYes * 100,
    mostLikelyScoreline: mostLikely.score,
  };
}

function computeConfidence(
  team1: TeamProfile,
  team2: TeamProfile,
  h2h: HeadToHeadFixture[]
): Prediction["confidence"] {
  let score = 0;
  const reasons: string[] = [];

  if (team1.goalAverages && team1.goalAverages.matchesPlayed >= 8) {
    score += 1;
  } else {
    reasons.push(`بيانات الموسم الحالي لفريق ${team1.team.name} محدودة`);
  }

  if (team2.goalAverages && team2.goalAverages.matchesPlayed >= 8) {
    score += 1;
  } else {
    reasons.push(`بيانات الموسم الحالي لفريق ${team2.team.name} محدودة`);
  }

  if (h2h.length >= 3) {
    score += 1;
  } else {
    reasons.push("عدد محدود من المواجهات المباشرة السابقة");
  }

  if (team1.standing && team2.standing) {
    score += 1;
  } else {
    reasons.push("ترتيب أحد الفريقين في الدوري غير متوفر (قد يكون منتخبًا أو دوريًا غير مغطى بالكامل)");
  }

  let overall: Prediction["confidence"]["overall"] = "متوسطة";
  if (score >= 3) overall = "عالية";
  else if (score <= 1) overall = "منخفضة";

  const reasoning =
    reasons.length > 0
      ? `درجة الثقة مبنية على توفر البيانات: ${reasons.join("، ")}.`
      : "التوقع مبني على بيانات كافية من الموسم الحالي والمواجهات المباشرة.";

  return { overall, reasoning };
}

export function generatePrediction(
  team1: TeamProfile,
  team2: TeamProfile,
  h2h: HeadToHeadFixture[],
  apiFootballPrediction?: {
    homeWinPercent: string | null;
    drawPercent: string | null;
    awayWinPercent: string | null;
    advice: string | null;
  } | null
): Prediction {
  const { xgHome, xgAway } = expectedGoals(team1, team2);
  const adjusted = adjustForHeadToHead(xgHome, xgAway, h2h, team1.team.name);
  const outcome = computeMatchOutcomeProbabilities(adjusted.xgHome, adjusted.xgAway);
  const confidence = computeConfidence(team1, team2, h2h);

  return {
    homeWinProbability: round1(outcome.homeWin),
    drawProbability: round1(outcome.draw),
    awayWinProbability: round1(outcome.awayWin),
    expectedGoalsHome: adjusted.xgHome,
    expectedGoalsAway: adjusted.xgAway,
    expectedTotalGoals: round1(adjusted.xgHome + adjusted.xgAway),
    bttsYesProbability: round1(outcome.bttsYes),
    over25Probability: round1(outcome.over25),
    under25Probability: round1(outcome.under25),
    mostLikelyScoreline: outcome.mostLikelyScoreline,
    confidence,
    apiFootballComparison: apiFootballPrediction ?? null,
  };
}
