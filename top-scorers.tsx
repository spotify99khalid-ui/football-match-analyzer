import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { TeamProfile } from "@/types/football";
import { Trophy } from "lucide-react";

export function TopScorersCard({ team }: { team: TeamProfile }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Trophy className="h-4 w-4 text-flood-500" />
          هدافو {team.league?.name ?? "الدوري"}
        </CardTitle>
        <CardDescription>أفضل 10 هدافين في الدوري الذي يشارك فيه {team.team.name}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-1.5">
        {team.topScorers.length === 0 && (
          <p className="text-sm text-muted-foreground">بيانات الهدافين غير متوفرة لهذا الدوري.</p>
        )}
        {team.topScorers.map((s, idx) => (
          <div
            key={`${s.playerName}-${idx}`}
            className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
              s.teamName === team.team.name ? "bg-flood-500/10" : ""
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-5 text-center font-mono text-xs text-muted-foreground">{idx + 1}</span>
              {s.playerPhoto && (
                <Image src={s.playerPhoto} alt={s.playerName} width={26} height={26} className="rounded-full" />
              )}
              <div>
                <p className="font-medium">{s.playerName}</p>
                <p className="text-[11px] text-muted-foreground">{s.teamName}</p>
              </div>
            </div>
            <span className="font-mono font-bold text-flood-500">{s.goals}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
