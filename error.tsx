"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <AlertTriangle className="h-10 w-10 text-danger" />
      <h2 className="font-display text-xl font-bold">حدث خطأ غير متوقع</h2>
      <p className="max-w-md text-sm text-muted-foreground">
        نعتذر عن هذا الخلل. يمكنك المحاولة مرة أخرى أو العودة للصفحة الرئيسية.
      </p>
      <Button onClick={reset}>إعادة المحاولة</Button>
    </div>
  );
}
