"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MatchHeader } from "@/components/analysis/match-header";
import { PredictionPanel } from "@/components/analysis/prediction-panel";
import { TeamStatsComparison } from "@/components/analysis/team-stats-comparison";
import { RecentForm } from "@/components/analysis/recent-form";
import { HeadToHeadList } from "@/components/analysis/head-to-head-list";
import { StandingsCard } from "@/components/analysis/standings-card";
import { InjuriesCard, SquadCard } from "@/components/analysis/injuries-squad";
import { TopScorersCard } from "@/components/analysis/top-scorers";
import { ReportPanel } from "@/components/analysis/report-panel";
import type { MatchAnalysisResponse } from "@/types/football";

export function AnalysisDashboard({ data }: { data: MatchAnalysisResponse }) {
  const { team1, team2, headToHead, prediction, report } = data;

  return (
    <div className="space-y-6">
      <MatchHeader team1={team1} team2={team2} />

      <Tabs defaultValue="overview" dir="rtl">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="form">الفورمة</TabsTrigger>
          <TabsTrigger value="h2h">المواجهات المباشرة</TabsTrigger>
          <TabsTrigger value="standings">الترتيب</TabsTrigger>
          <TabsTrigger value="squad">التشكيلة والإصابات</TabsTrigger>
          <TabsTrigger value="scorers">الهدافون</TabsTrigger>
          <TabsTrigger value="report">التقرير الكامل</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <PredictionPanel prediction={prediction} team1={team1} team2={team2} />
          <TeamStatsComparison team1={team1} team2={team2} />
        </TabsContent>

        <TabsContent value="form" className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <RecentForm team={team1} count={5} />
            <RecentForm team={team1} count={10} />
          </div>
          <div className="space-y-6">
            <RecentForm team={team2} count={5} />
            <RecentForm team={team2} count={10} />
          </div>
        </TabsContent>

        <TabsContent value="h2h">
          <HeadToHeadList fixtures={headToHead} team1Name={team1.team.name} team2Name={team2.team.name} />
        </TabsContent>

        <TabsContent value="standings">
          <StandingsCard team1={team1} team2={team2} />
        </TabsContent>

        <TabsContent value="squad" className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <InjuriesCard team={team1} />
            <SquadCard team={team1} />
          </div>
          <div className="space-y-6">
            <InjuriesCard team={team2} />
            <SquadCard team={team2} />
          </div>
        </TabsContent>

        <TabsContent value="scorers" className="grid gap-6 md:grid-cols-2">
          <TopScorersCard team={team1} />
          <TopScorersCard team={team2} />
        </TabsContent>

        <TabsContent value="report">
          <ReportPanel report={report} team1={team1} team2={team2} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
