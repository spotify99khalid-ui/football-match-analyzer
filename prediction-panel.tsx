"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { Prediction, TeamProfile } from "@/types/football";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";

const CONFIDENCE_COLOR: Record<Prediction["confidence"]["overall"], string> = {
  عالية: "win",
  متوسطة: "draw",
  منخفضة: "loss",
};

export function PredictionPanel({
  prediction,
  team1,
  team2,
}: {
  prediction: Prediction;
  team1: TeamProfile;
  team2: TeamProfile;
}) {
  const chartData = [
    { name: team1.team.name, احتمال: prediction.homeWinProbability },
    { name: "تعادل", احتمال: prediction.drawProbability },
    { name: team2.team.name, احتمال: prediction.awayWinProbability },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>احتمالات نتيجة المباراة</CardTitle>
          <CardDescription>توقعات احتمالية غير مضمونة، مبنية على البيانات الإحصائية المتاحة</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-56 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} unit="%" />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="احتمال" radius={[6, 6, 0, 0]} fill="#F4B740" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 space-y-4">
            <ProbabilityRow label={`فوز ${team1.team.name}`} value={prediction.homeWinProbability} />
            <ProbabilityRow label="التعادل" value={prediction.drawProbability} />
            <ProbabilityRow label={`فوز ${team2.team.name}`} value={prediction.awayWinProbability} />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">الأهداف المتوقعة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{team1.team.name}</span>
              <span className="font-mono text-lg font-bold text-flood-500">{prediction.expectedGoalsHome}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{team2.team.name}</span>
              <span className="font-mono text-lg font-bold text-flood-500">{prediction.expectedGoalsAway}</span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="text-sm font-semibold">الإجمالي المتوقع</span>
              <span className="font-mono text-lg font-bold">{prediction.expectedTotalGoals}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">أسواق إضافية</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <MiniStat label="كلا الفريقين يسجل (BTTS)" value={`${prediction.bttsYesProbability}%`} />
            <MiniStat label="أكثر من 2.5 هدف" value={`${prediction.over25Probability}%`} />
            <MiniStat label="أقل من 2.5 هدف" value={`${prediction.under25Probability}%`} />
            <MiniStat label="النتيجة الأرجح" value={prediction.mostLikelyScoreline} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold">درجة الثقة في التوقع</span>
              <Badge variant={CONFIDENCE_COLOR[prediction.confidence.overall] as "win" | "draw" | "loss"}>
                {prediction.confidence.overall}
              </Badge>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{prediction.confidence.reasoning}</p>
          </CardContent>
        </Card>

        {prediction.apiFootballComparison && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">مقارنة مع توقعات API-Football</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <MiniStat label="فوز الفريق الأول" value={prediction.apiFootballComparison.homeWinPercent ?? "-"} />
              <MiniStat label="تعادل" value={prediction.apiFootballComparison.drawPercent ?? "-"} />
              <MiniStat label="فوز الفريق الثاني" value={prediction.apiFootballComparison.awayWinPercent ?? "-"} />
              {prediction.apiFootballComparison.advice && (
                <p className="pt-2 text-xs text-muted-foreground border-t border-border">
                  {prediction.apiFootballComparison.advice}
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function ProbabilityRow({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-mono font-bold">{value}%</span>
      </div>
      <Progress value={value} />
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono font-semibold">{value}</span>
    </div>
  );
}
