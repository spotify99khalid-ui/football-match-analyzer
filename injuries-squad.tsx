import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { TeamProfile } from "@/types/football";
import { UserX } from "lucide-react";

export function InjuriesCard({ team }: { team: TeamProfile }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <UserX className="h-4 w-4 text-danger" />
          إصابات وغيابات {team.team.name}
        </CardTitle>
        <CardDescription>
          {team.injuries.length > 0 ? `${team.injuries.length} حالة مسجّلة` : "لا توجد إصابات مؤثرة مسجّلة حاليًا"}
        </CardDescription>
      </CardHeader>
      {team.injuries.length > 0 && (
        <CardContent className="space-y-2">
          {team.injuries.map((inj, idx) => (
            <div
              key={`${inj.playerName}-${idx}`}
              className="flex items-center justify-between rounded-lg border border-border/70 bg-background/40 px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-2">
                {inj.playerPhoto && (
                  <Image src={inj.playerPhoto} alt={inj.playerName} width={28} height={28} className="rounded-full" />
                )}
                <span className="font-medium">{inj.playerName}</span>
              </div>
              <Badge variant="outline" className="text-danger border-danger/40">
                {inj.type || inj.reason}
              </Badge>
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  );
}

export function SquadCard({ team }: { team: TeamProfile }) {
  const byPosition = team.squad.reduce<Record<string, typeof team.squad>>((acc, p) => {
    const key = p.position || "غير محدد";
    acc[key] = acc[key] || [];
    acc[key].push(p);
    return acc;
  }, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">التشكيلة المتوقعة · {team.team.name}</CardTitle>
        <CardDescription>القائمة الكاملة للفريق حسب المركز</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.keys(byPosition).length === 0 && (
          <p className="text-sm text-muted-foreground">قائمة اللاعبين غير متوفرة حاليًا لهذا الفريق.</p>
        )}
        {Object.entries(byPosition).map(([position, players]) => (
          <div key={position}>
            <p className="mb-2 text-xs font-semibold text-flood-500">{position}</p>
            <div className="flex flex-wrap gap-2">
              {players.map((p) => (
                <span
                  key={p.id}
                  className="rounded-full border border-border bg-background/50 px-3 py-1 text-xs"
                >
                  {p.number ? `#${p.number} ` : ""}
                  {p.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
