import { NextRequest, NextResponse } from "next/server";
import { searchTeam } from "@/services/football-service";

export const runtime = "nodejs";

/**
 * نقطة نهاية للاقتراح التلقائي أثناء كتابة اسم الفريق
 * GET /api/teams/search?q=اسم الفريق
 */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchTeam(q);
    return NextResponse.json({
      results: results.slice(0, 8).map((r) => ({
        id: r.team.id,
        name: r.team.name,
        country: r.team.country,
        logo: r.team.logo,
        national: r.team.national,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      { results: [], error: err instanceof Error ? err.message : "خطأ غير متوقع" },
      { status: 200 }
    );
  }
}
