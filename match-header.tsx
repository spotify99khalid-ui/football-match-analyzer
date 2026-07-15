import Image from "next/image";
import type { TeamProfile } from "@/types/football";
import { Badge } from "@/components/ui/badge";

export function MatchHeader({ team1, team2 }: { team1: TeamProfile; team2: TeamProfile }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-pitch-800/40 to-transparent p-6 sm:p-10">
      <div className="pointer-events-none absolute inset-0 bg-turf-lines opacity-30" />
      <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
        <TeamBlock team={team1} align="right" />

        <div className="flex flex-col items-center gap-2">
          <span className="font-display text-3xl font-black text-flood-500 sm:text-4xl">VS</span>
          {team1.league && (
            <Badge variant="outline" className="text-[11px]">
              {team1.league.name} · {team1.league.season}
            </Badge>
          )}
        </div>

        <TeamBlock team={team2} align="left" />
      </div>
    </div>
  );
}

function TeamBlock({ team, align }: { team: TeamProfile; align: "left" | "right" }) {
  return (
    <div className={`flex flex-1 flex-col items-center gap-3 ${align === "right" ? "sm:items-start" : "sm:items-end"}`}>
      <div className="flex items-center gap-3">
        {align === "left" && <TeamMeta team={team} align={align} />}
        {team.team.logo ? (
          <Image
            src={team.team.logo}
            alt={team.team.name}
            width={64}
            height={64}
            className="h-16 w-16 rounded-full bg-white/5 object-contain p-1"
          />
        ) : (
          <div className="h-16 w-16 rounded-full bg-muted" />
        )}
        {align === "right" && <TeamMeta team={team} align={align} />}
      </div>
    </div>
  );
}

function TeamMeta({ team, align }: { team: TeamProfile; align: "left" | "right" }) {
  return (
    <div className={align === "right" ? "text-right" : "text-left"}>
      <p className="font-display text-lg font-bold sm:text-xl">{team.team.name}</p>
      <p className="text-xs text-muted-foreground">
        {team.standing ? `المركز ${team.standing.rank} · ${team.standing.points} نقطة` : team.team.country ?? "منتخب وطني"}
      </p>
    </div>
  );
}
