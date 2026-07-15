"use client";

import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export function AnalysisError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-danger/30 bg-danger/5 p-10 text-center">
      <AlertTriangle className="h-8 w-8 text-danger" />
      <p className="font-display text-lg font-bold">تعذّر إتمام التحليل</p>
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      <Button variant="outline" onClick={onRetry}>
        إعادة المحاولة
      </Button>
    </div>
  );
}
