"use client";

import { Suspense, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAnalyzeMatch } from "@/hooks/useAnalyzeMatch";
import { AnalysisDashboard } from "@/components/analysis/analysis-dashboard";
import { AnalysisLoading } from "@/components/analysis/analysis-loading";
import { AnalysisError } from "@/components/analysis/analysis-error";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";
import axios from "axios";

export default function AnalysisPage() {
  return (
    <Suspense
      fallback={
        <div className="container flex justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-flood-500" />
        </div>
      }
    >
      <AnalysisPageContent />
    </Suspense>
  );
}

function AnalysisPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const team1 = searchParams.get("team1") ?? "";
  const team2 = searchParams.get("team2") ?? "";

  const { mutate, data, isPending, isError, error, reset } = useAnalyzeMatch();
  const lastKey = useRef<string | null>(null);

  useEffect(() => {
    if (!team1 || !team2) return;
    const key = `${team1}__${team2}`;
    if (lastKey.current === key) return;
    lastKey.current = key;
    reset();
    mutate({ team1, team2 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [team1, team2]);

  if (!team1 || !team2) {
    return (
      <div className="container py-16 text-center">
        <p className="mb-4 text-lg font-semibold">لم يتم تحديد الفريقين للتحليل</p>
        <Button onClick={() => router.push("/")}>
          <ArrowRight className="h-4 w-4" />
          العودة للصفحة الرئيسية
        </Button>
      </div>
    );
  }

  const errorMessage = isError
    ? axios.isAxiosError(error)
      ? (error.response?.data?.error as string) ?? "حدث خطأ غير متوقع أثناء التحليل"
      : error instanceof Error
      ? error.message
      : "حدث خطأ غير متوقع أثناء التحليل"
    : null;

  return (
    <div className="container py-8">
      <div className="mb-6 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => router.push("/")}>
          <ArrowRight className="h-4 w-4" />
          مباراة جديدة
        </Button>
      </div>

      {isPending && <AnalysisLoading team1={team1} team2={team2} />}

      {isError && errorMessage && (
        <AnalysisError message={errorMessage} onRetry={() => mutate({ team1, team2 })} />
      )}

      {data && <AnalysisDashboard data={data} />}
    </div>
  );
}
