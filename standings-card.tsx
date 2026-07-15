import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { TeamProfile } from "@/types/football";

export function StandingsCard({ team1, team2 }: { team1: TeamProfile; team2: TeamProfile }) {
  const rows = [team1, team2].filter((t) => t.standing);

  if (rows.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>ترتيب الدوري</CardTitle>
          <CardDescription>لا تتوفر بيانات ترتيب (قد يكون الفريقان منتخبين وطنيين)</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>ترتيب الدوري</CardTitle>
        <CardDescription>الموسم الحالي</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2 text-right font-medium">الفريق</th>
                <th className="py-2 text-center font-medium">المركز</th>
                <th className="py-2 text-center font-medium">لعب</th>
                <th className="py-2 text-center font-medium">فوز</th>
                <th className="py-2 text-center font-medium">تعادل</th>
                <th className="py-2 text-center font-medium">خسارة</th>
                <th className="py-2 text-center font-medium">له/عليه</th>
                <th className="py-2 text-center font-medium">النقاط</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.team.id} className="border-b border-border/50 last:border-0">
                  <td className="py-2.5 font-medium">{t.team.name}</td>
                  <td className="py-2.5 text-center font-mono">{t.standing!.rank}</td>
                  <td className="py-2.5 text-center font-mono">{t.standing!.played}</td>
                  <td className="py-2.5 text-center font-mono text-win">{t.standing!.win}</td>
                  <td className="py-2.5 text-center font-mono text-draw">{t.standing!.draw}</td>
                  <td className="py-2.5 text-center font-mono text-loss">{t.standing!.lose}</td>
                  <td className="py-2.5 text-center font-mono">
                    {t.standing!.goalsFor}/{t.standing!.goalsAgainst}
                  </td>
                  <td className="py-2.5 text-center font-mono font-bold">{t.standing!.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
