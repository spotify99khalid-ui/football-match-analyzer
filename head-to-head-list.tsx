import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { HeadToHeadFixture } from "@/types/football";
import { formatMatchDate } from "@/lib/utils";

export function HeadToHeadList({
  fixtures,
  team1Name,
  team2Name,
}: {
  fixtures: HeadToHeadFixture[];
  team1Name: string;
  team2Name: string;
}) {
  const team1Wins = fixtures.filter(
    (f) => (f.winner === "home" && f.homeTeam === team1Name) || (f.winner === "away" && f.awayTeam === team1Name)
  ).length;
  const team2Wins = fixtures.filter(
    (f) => (f.winner === "home" && f.homeTeam === team2Name) || (f.winner === "away" && f.awayTeam === team2Name)
  ).length;
  const draws = fixtures.filter((f) => f.winner === "draw").length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>المواجهات المباشرة</CardTitle>
        <CardDescription>
          {fixtures.length > 0
            ? `آخر ${fixtures.length} مواجهات: ${team1Wins} فوز لـ${team1Name} · ${draws} تعادل · ${team2Wins} فوز لـ${team2Name}`
            : "لا يوجد سجل مواجهات مباشرة سابقة متوفر"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {fixtures.map((f) => (
          <div
            key={f.fixtureId}
            className="flex items-center justify-between rounded-lg border border-border/70 bg-background/40 px-3 py-2.5 text-sm"
          >
            <div>
              <p className="font-medium">
                {f.homeTeam} <span className="text-muted-foreground">×</span> {f.awayTeam}
              </p>
              <p className="text-[11px] text-muted-foreground">{formatMatchDate(f.date)} · {f.league}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold">
                {f.homeGoals ?? "-"} : {f.awayGoals ?? "-"}
              </span>
              {f.winner === "draw" && <Badge variant="draw">تعادل</Badge>}
              {f.winner === "home" && <Badge variant="outline">{f.homeTeam}</Badge>}
              {f.winner === "away" && <Badge variant="outline">{f.awayTeam}</Badge>}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
