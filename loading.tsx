import { Loader2 } from "lucide-react";

export default function AnalysisRouteLoading() {
  return (
    <div className="container flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-flood-500" />
      <p className="text-sm text-muted-foreground">جارٍ تحضير صفحة التحليل...</p>
    </div>
  );
}
