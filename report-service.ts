import type { TeamProfile, HeadToHeadFixture, Prediction, MatchAnalysisReport } from "@/types/football";

/**
 * يبني تقريرًا تحليليًا نصيًا بالعربية اعتمادًا على البيانات المُجمَّعة،
 * دون استدعاء أي نموذج لغوي خارجي — التقرير يُبنى من قواعد وقيم عددية مباشرة.
 */

function describeForm(form: string | null): string {
  if (!form) return "غير معروفة";
  const wins = (form.match(/W/g) || []).length;
  const draws = (form.match(/D/g) || []).length;
  const losses = (form.match(/L/g) || []).length;
  if (wins >= 4) return "ممتازة (سلسلة انتصارات لافتة)";
  if (wins === 3) return "جيدة جدًا";
  if (wins === 2 && losses <= 1) return "مستقرة نسبيًا";
  if (losses >= 3) return "سيئة ومقلقة";
  if (draws >= 3) return "متذبذبة وتميل للتعادلات";
  return "متوسطة";
}

function buildStrengths(team: TeamProfile): string[] {
  const points: string[] = [];
  const ga = team.goalAverages;

  if (ga && ga.scoredTotal >= 1.8) {
    points.push(`خط هجومي فعّال بمعدل ${ga.scoredTotal.toFixed(1)} هدف لكل مباراة`);
  }
  if (ga && ga.concededTotal <= 1.0) {
    points.push(`دفاع متماسك يستقبل ${ga.concededTotal.toFixed(1)} هدف فقط في المتوسط`);
  }
  if (ga && ga.cleanSheets >= Math.max(3, ga.matchesPlayed * 0.3)) {
    points.push(`حافظ على نظافة شباكه في ${ga.cleanSheets} مباراة من أصل ${ga.matchesPlayed}`);
  }
  if (team.standing && team.standing.rank <= 5) {
    points.push(`يحتل مركزًا متقدمًا (المركز ${team.standing.rank}) في ${team.standing.leagueName}`);
  }
  if (team.standing?.form) {
    const desc = describeForm(team.standing.form);
    if (desc.includes("ممتازة") || desc.includes("جيدة")) {
      points.push(`الفورمة الحالية ${desc} (${team.standing.form})`);
    }
  }
  if (team.topScorers.length > 0) {
    const teamTopScorer = team.topScorers.find((s) => s.teamName === team.team.name);
    if (teamTopScorer) {
      points.push(`يملك هدافًا بارزًا: ${teamTopScorer.playerName} برصيد ${teamTopScorer.goals} هدفًا`);
    }
  }
  if (team.injuries.length === 0) {
    points.push("لا توجد إصابات مسجّلة مؤثرة حاليًا حسب بيانات الـ API");
  }

  if (points.length === 0) points.push("بيانات الأداء الحالية غير كافية لتحديد نقاط قوة واضحة");
  return points;
}

function buildWeaknesses(team: TeamProfile): string[] {
  const points: string[] = [];
  const ga = team.goalAverages;

  if (ga && ga.concededTotal >= 1.5) {
    points.push(`دفاع هش يستقبل ${ga.concededTotal.toFixed(1)} هدف في المتوسط لكل مباراة`);
  }
  if (ga && ga.scoredTotal <= 1.0) {
    points.push(`هجوم غير منتظم بمعدل تسجيل منخفض (${ga.scoredTotal.toFixed(1)} هدف/مباراة)`);
  }
  if (ga && ga.failedToScore >= Math.max(3, ga.matchesPlayed * 0.25)) {
    points.push(`فشل في التسجيل في ${ga.failedToScore} مباراة من أصل ${ga.matchesPlayed}`);
  }
  if (team.standing && team.standing.rank >= 15) {
    points.push(`يحتل مركزًا متأخرًا (المركز ${team.standing.rank}) في ${team.standing.leagueName}`);
  }
  if (team.standing?.form) {
    const desc = describeForm(team.standing.form);
    if (desc.includes("سيئة") || desc.includes("متذبذبة")) {
      points.push(`الفورمة الحالية ${desc} (${team.standing.form})`);
    }
  }
  if (team.injuries.length >= 3) {
    points.push(`يعاني من غيابات مؤثرة: ${team.injuries.length} لاعبًا مصابًا حسب آخر تحديث`);
  }
  if (team.cardsCorners && team.cardsCorners.avgYellowCards >= 2.5) {
    points.push(`ينضبط بشكل ملحوظ: متوسط ${team.cardsCorners.avgYellowCards} بطاقة صفراء لكل مباراة، ما قد يعرّضه لطرد لاعبين`);
  }

  if (points.length === 0) points.push("لا توجد نقاط ضعف واضحة بارزة في البيانات المتاحة");
  return points;
}

function buildAttackAnalysis(team1: TeamProfile, team2: TeamProfile): string {
  const g1 = team1.goalAverages?.scoredTotal ?? null;
  const g2 = team2.goalAverages?.scoredTotal ?? null;

  if (g1 === null || g2 === null) {
    return "بيانات الهجوم غير مكتملة لأحد الفريقين، ويُنصح بالاعتماد على المؤشرات المتاحة الأخرى مثل الفورمة والمواجهات المباشرة.";
  }

  const diff = g1 - g2;
  const leader = diff >= 0 ? team1.team.name : team2.team.name;
  const gap = Math.abs(diff).toFixed(1);

  let text = `يسجل ${team1.team.name} بمعدل ${g1.toFixed(1)} هدف/مباراة مقابل ${g2.toFixed(1)} هدف/مباراة لـ${team2.team.name}. `;
  if (Math.abs(diff) < 0.3) {
    text += "الفارق الهجومي بين الفريقين ضئيل جدًا، ما يجعل الكفة الهجومية متقاربة إلى حد كبير.";
  } else {
    text += `يمتلك ${leader} أفضلية هجومية واضحة بفارق ${gap} هدف في المتوسط.`;
  }
  return text;
}

function buildDefenseAnalysis(team1: TeamProfile, team2: TeamProfile): string {
  const c1 = team1.goalAverages?.concededTotal ?? null;
  const c2 = team2.goalAverages?.concededTotal ?? null;

  if (c1 === null || c2 === null) {
    return "بيانات الاستقبال الدفاعي غير مكتملة لأحد الفريقين ضمن الموسم الحالي.";
  }

  const solidTeam = c1 < c2 ? team1.team.name : team2.team.name;
  const weakerTeam = c1 < c2 ? team2.team.name : team1.team.name;
  const bestVal = Math.min(c1, c2).toFixed(1);
  const worstVal = Math.max(c1, c2).toFixed(1);

  return `يتمتع ${solidTeam} بخط دفاعي أكثر صلابة بمعدل استقبال ${bestVal} هدف/مباراة، بينما يستقبل ${weakerTeam} أهدافًا أكثر بمعدل ${worstVal} هدف/مباراة، ما قد يمنح الفريق الهجومي في المواجهة فرصًا أكبر لاستغلال الثغرات الدفاعية.`;
}

function buildTacticalAnalysis(team1: TeamProfile, team2: TeamProfile, h2h: HeadToHeadFixture[]): string {
  const parts: string[] = [];

  if (team1.cardsCorners?.avgPossession && team2.cardsCorners?.avgPossession) {
    const p1 = team1.cardsCorners.avgPossession;
    const p2 = team2.cardsCorners.avgPossession;
    const dominant = p1 > p2 ? team1.team.name : team2.team.name;
    parts.push(`يميل ${dominant} للسيطرة على الاستحواذ في مبارياته الأخيرة (${Math.max(p1, p2)}%)، ما يرجّح اعتماده على بناء الهجمات المنظمة.`);
  }

  if (team1.cardsCorners?.avgCorners && team2.cardsCorners?.avgCorners) {
    const c1 = team1.cardsCorners.avgCorners;
    const c2 = team2.cardsCorners.avgCorners;
    parts.push(`من ناحية الضغط الهجومي عبر الأطراف، يحصل ${team1.team.name} على ${c1} ركنية في المتوسط مقابل ${c2} لـ${team2.team.name}.`);
  }

  if (h2h.length > 0) {
    const homeWinsH2h = h2h.filter((f) => f.winner === "home").length;
    const drawsH2h = h2h.filter((f) => f.winner === "draw").length;
    parts.push(`في آخر ${h2h.length} مواجهات مباشرة، انتهت ${drawsH2h} منها بالتعادل، ما يعكس (${drawsH2h >= h2h.length / 2 ? "توازنًا تكتيكيًا واضحًا" : "تفوقًا نسبيًا لأحد الفريقين"}) تاريخيًا بينهما.`);
  } else {
    parts.push("لا يوجد سجل كافٍ من المواجهات المباشرة السابقة بين الفريقين لاستخلاص نمط تكتيكي تاريخي واضح.");
  }

  return parts.join(" ");
}

function buildComparisonSummary(team1: TeamProfile, team2: TeamProfile): string {
  const rank1 = team1.standing?.rank;
  const rank2 = team2.standing?.rank;
  const pts1 = team1.standing?.points;
  const pts2 = team2.standing?.points;

  if (rank1 && rank2) {
    const better = rank1 < rank2 ? team1.team.name : team2.team.name;
    return `على صعيد الترتيب، يتقدم ${better} في جدول الدوري (المركز ${Math.min(rank1, rank2)} مقابل ${Math.max(rank1, rank2)})${
      pts1 && pts2 ? ` برصيد نقاط ${rank1 < rank2 ? pts1 : pts2} مقابل ${rank1 < rank2 ? pts2 : pts1}` : ""
    }، ما يعكس فارقًا في المستوى العام للموسم الحالي قد لا يظهر بالضرورة في مباراة واحدة.`;
  }

  return "لا تتوفر بيانات ترتيب كافية للمقارنة المباشرة (قد يكون أحد الفريقين منتخبًا وطنيًا لا يخضع لترتيب دوري تقليدي).";
}

function buildOverallSummary(
  team1: TeamProfile,
  team2: TeamProfile,
  prediction: Prediction
): string {
  const favorite =
    prediction.homeWinProbability > prediction.awayWinProbability
      ? team1.team.name
      : prediction.awayWinProbability > prediction.homeWinProbability
      ? team2.team.name
      : null;

  if (!favorite || Math.abs(prediction.homeWinProbability - prediction.awayWinProbability) < 8) {
    return `تبدو المواجهة بين ${team1.team.name} و${team2.team.name} متوازنة إلى حد كبير وفق البيانات المتاحة، مع احتمالية تعادل معقولة (${prediction.drawProbability.toFixed(0)}%). يُتوقع أن تشهد المباراة نحو ${prediction.expectedTotalGoals.toFixed(1)} هدف إجمالًا.`;
  }

  return `تشير المعطيات إلى أفضلية نسبية لصالح ${favorite}، مع توقع بنحو ${prediction.expectedTotalGoals.toFixed(1)} هدف إجمالي في المباراة والنتيجة الأكثر ترجيحًا ${prediction.mostLikelyScoreline}. ومع ذلك، تبقى كرة القدم مليئة بالمفاجآت وهذه توقعات احتمالية غير مضمونة.`;
}

export function buildMatchReport(
  team1: TeamProfile,
  team2: TeamProfile,
  h2h: HeadToHeadFixture[],
  prediction: Prediction
): MatchAnalysisReport {
  return {
    strengths: { team1: buildStrengths(team1), team2: buildStrengths(team2) },
    weaknesses: { team1: buildWeaknesses(team1), team2: buildWeaknesses(team2) },
    attackAnalysis: buildAttackAnalysis(team1, team2),
    defenseAnalysis: buildDefenseAnalysis(team1, team2),
    tacticalAnalysis: buildTacticalAnalysis(team1, team2, h2h),
    comparisonSummary: buildComparisonSummary(team1, team2),
    overallSummary: buildOverallSummary(team1, team2, prediction),
  };
}
