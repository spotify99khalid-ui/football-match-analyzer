"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { TeamCombobox } from "@/components/home/team-combobox";
import { Loader2, Zap } from "lucide-react";

export function MatchSearchForm() {
  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!team1.trim() || !team2.trim()) return;
    setSubmitting(true);
    const params = new URLSearchParams({ team1: team1.trim(), team2: team2.trim() });
    router.push(`/analysis?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-border bg-card/80 p-6 backdrop-blur-sm sm:p-8"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 h-[200%] w-24 bg-gradient-to-b from-transparent via-flood-500/10 to-transparent animate-sweep" />
      </div>

      <div className="relative flex flex-col items-stretch gap-4 sm:flex-row sm:items-end">
        <TeamCombobox
          label="الفريق الأول"
          placeholder="مثال: ريال مدريد"
          value={team1}
          onChange={setTeam1}
          side="team1"
        />

        <div className="flex h-12 shrink-0 items-center justify-center sm:mb-0">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-flood-500/15 font-display text-sm font-black text-flood-500">
            VS
          </span>
        </div>

        <TeamCombobox
          label="الفريق الثاني"
          placeholder="مثال: برشلونة"
          value={team2}
          onChange={setTeam2}
          side="team2"
        />
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={submitting || !team1.trim() || !team2.trim()}
        className="relative mt-6 w-full text-base"
      >
        {submitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            جارٍ التحضير للتحليل...
          </>
        ) : (
          <>
            <Zap className="h-5 w-5" />
            تحليل المباراة
          </>
        )}
      </Button>
    </form>
  );
}
