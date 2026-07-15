"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { TeamProfile } from "@/types/football";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, Legend } from "recharts";

export function TeamStatsComparison({ team1, team2 }: { team1: TeamProfile; team2: TeamProfile }) {
  const rows = [
    {
      label: "معدل الأهداف المسجَّلة",
      t1: team1.goalAverages?.scoredTotal ?? 0,
      t2: team2.goalAverages?.scoredTotal ?? 0,
    },
    {
      label: "معدل الأهداف المستقبَلة",
      t1: team1.goalAverages?.concededTotal ?? 0,
      t2: team2.goalAverages?.concededTotal ?? 0,
    },
    {
      label: "متوسط الركنيات",
      t1: team1.cardsCorners?.avgCorners ?? 0,
      t2: team2.cardsCorners?.avgCorners ?? 0,
    },
    {
      label: "متوسط البطاقات الصفراء",
      t1: team1.cardsCorners?.avgYellowCards ?? 0,
      t2: team2.cardsCorners?.avgYellowCards ?? 0,
    },
    {
      label: "متوسط الفوايل",
      t1: team1.cardsCorners?.avgFouls ?? 0,
      t2: team2.cardsCorners?.avgFouls ?? 0,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>مقارنة الإحصائيات</CardTitle>
        <CardDescription>مقارنة مباشرة بين معدلات الأداء الهجومي والدفاعي والانضباط</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis
                type="category"
                dataKey="label"
                width={150}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="t1" name={team1.team.name} fill="#F4B740" radius={[0, 4, 4, 0]} />
              <Bar dataKey="t2" name={team2.team.name} fill="#2F7A55" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
