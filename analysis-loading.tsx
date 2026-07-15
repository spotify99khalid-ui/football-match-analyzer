import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";

export function AnalysisLoading({ team1, team2 }: { team1: string; team2: string }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card/60 p-10 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-flood-500" />
        <p className="font-display text-lg font-bold">
          جارٍ تحليل مباراة {team1} × {team2}
        </p>
        <p className="max-w-md text-sm text-muted-foreground">
          نقوم بجمع الإحصائيات، المواجهات المباشرة، التشكيلات، والإصابات من API-Football
          وحساب التوقعات الاحتمالية... قد يستغرق هذا بضع ثوانٍ.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
