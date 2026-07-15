import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle2, XCircle, Swords, ShieldHalf, Brain, FileText } from "lucide-react";
import type { MatchAnalysisReport, TeamProfile } from "@/types/football";

export function ReportPanel({
  report,
  team1,
  team2,
}: {
  report: MatchAnalysisReport;
  team1: TeamProfile;
  team2: TeamProfile;
}) {
  return (
    <div className="space-y-4">
      <Card className="border-flood-500/30 bg-flood-500/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-4.5 w-4.5 text-flood-500" />
            الملخص الشامل
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="leading-relaxed">{report.overallSummary}</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <StrengthWeaknessCard
          title={`نقاط قوة ${team1.team.name}`}
          items={report.strengths.team1}
          icon={<CheckCircle2 className="h-4 w-4 text-win" />}
        />
        <StrengthWeaknessCard
          title={`نقاط قوة ${team2.team.name}`}
          items={report.strengths.team2}
          icon={<CheckCircle2 className="h-4 w-4 text-win" />}
        />
        <StrengthWeaknessCard
          title={`نقاط ضعف ${team1.team.name}`}
          items={report.weaknesses.team1}
          icon={<XCircle className="h-4 w-4 text-danger" />}
        />
        <StrengthWeaknessCard
          title={`نقاط ضعف ${team2.team.name}`}
          items={report.weaknesses.team2}
          icon={<XCircle className="h-4 w-4 text-danger" />}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <AnalysisCard icon={<Swords className="h-4 w-4 text-flood-500" />} title="التحليل الهجومي" text={report.attackAnalysis} />
        <AnalysisCard icon={<ShieldHalf className="h-4 w-4 text-flood-500" />} title="التحليل الدفاعي" text={report.defenseAnalysis} />
      </div>

      <AnalysisCard icon={<Brain className="h-4 w-4 text-flood-500" />} title="التحليل التكتيكي" text={report.tacticalAnalysis} />

      <Card>
        <CardHeader>
          <CardTitle>مقارنة عامة بين الفريقين</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="leading-relaxed">{report.comparisonSummary}</p>
        </CardContent>
      </Card>
    </div>
  );
}

function StrengthWeaknessCard({ title, items, icon }: { title: string; items: string[]; icon: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm leading-relaxed">
              <span className="mt-0.5 shrink-0">{icon}</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function AnalysisCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-2 text-sm font-semibold text-foreground">
          {icon}
          {title}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
      </CardContent>
    </Card>
  );
}
