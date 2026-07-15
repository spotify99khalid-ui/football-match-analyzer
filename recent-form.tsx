import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { FixtureSummary, TeamProfile } from "@/types/football";
import { formatMatchDate } from "@/lib/utils";

function resultBadge(fixture: FixtureSummary, teamName: string) {
  if (fixture.homeGoals === null || fixture.awayGoals === null) {
    return <Badge variant="outline">لم تُلعب بعد</Badge>;
  }
  const isHome = fixture.homeTeam === teamName;
  const teamGoals = isHome ? fixture.homeGoals : fixture.awayGoals;
  const oppGoals = isHome ? fixture.awayGoals : fixture.homeGoals;

  if (teamGoals > oppGoals) return <Badge variant="win">فوز</Badge>;
  if (teamGoals < oppGoals) return <Badge variant="loss">خسارة</Badge>;
  return <Badge variant="draw">تعادل</Badge>;
}

function FixtureRow({ fixture, teamName }: { fixture: FixtureSummary; teamName: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-background/40 px-3 py-2.5 text-sm">
      <div className="flex items-center gap-2 min-w-0">
        {fixture.leagueLogo && (
          <Image src={fixture.leagueLogo} alt="" width={16} height={16} className="shrink-0 opacity-70" />
        )}
        <div className="min-w-0">
          <p className="truncate font-medium">
            {fixture.homeTeam} <span className="text-muted-foreground">×</span> {fixture.awayTeam}
          </p>
          <p className="text-[11px] text-muted-foreground">{formatMatchDate(fixture.date)} · {fixture.league}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="font-mono font-bold">
          {fixture.homeGoals ?? "-"} : {fixture.awayGoals ?? "-"}
        </span>
        {resultBadge(fixture, teamName)}
      </div>
    </div>
  );
}

export function RecentForm({ team, count }: { team: TeamProfile; count: 5 | 10 }) {
  const fixtures = count === 5 ? team.last5 : team.last10;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{team.team.name} · آخر {count} مباريات</CardTitle>
        <CardDescription>
          {team.standing?.form ? `الفورمة: ${team.standing.form}` : "أحدث النتائج المسجَّلة"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {fixtures.length === 0 && (
          <p className="text-sm text-muted-foreground">لا توجد بيانات مباريات كافية.</p>
        )}
        {fixtures.map((f) => (
          <FixtureRow key={f.fixtureId} fixture={f} teamName={team.team.name} />
        ))}
      </CardContent>
    </Card>
  );
}
