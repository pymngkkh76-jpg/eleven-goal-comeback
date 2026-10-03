import { Crest } from "@/components/Crest";
import { SLOTS, type Squad } from "@/game/engine";
import { uclSquadHistorical } from "@/game/ucl/adapter";
import { clubIdsForCareerProfile } from "@/game/ucl/chemistry";
import { UCL_CLUB_BY_ID, type UclHistoricalPlayer } from "@/game/ucl/data";

/** Club Core ×N = how many drafted players' eligible careers include that club. */
function clubCores(drafted: UclHistoricalPlayer[]) {
  const counts = new Map<string, number>();
  for (const p of drafted) {
    for (const clubId of clubIdsForCareerProfile(p.careerProfileId)) {
      counts.set(clubId, (counts.get(clubId) ?? 0) + 1);
    }
  }
  const all = [...counts.entries()].map(([clubId, count]) => ({ clubId, count }));
  const active = all
    .filter((c) => c.count >= 2)
    .sort((a, b) => b.count - a.count || a.clubId.localeCompare(b.clubId));
  const potential = all
    .filter((c) => c.count === 1)
    .sort((a, b) => a.clubId.localeCompare(b.clubId));
  return { active, potential };
}

/**
 * UCL draft lineup: compact two-column XI + Club Cores strategic panel.
 * Replaces the graphical pitch in UCL draft contexts only; Classic keeps Pitch.
 */
export function UclLineupPanel({ squad, title = "Your XI" }: { squad: Squad; title?: string }) {
  const drafted = uclSquadHistorical(squad);
  const { active, potential } = clubCores(drafted);
  // Right column can never grow taller than the left 11-slot column.
  const shown = [...active, ...potential].slice(0, 11);
  const hidden = active.length + potential.length - shown.length;

  return (
    <div className="glass-card grid grid-cols-[11fr_9fr] gap-3 rounded-xl p-3 sm:gap-4">
      <div className="min-w-0">
        <p className="text-[9px] uppercase tracking-[0.3em] text-gold-soft/70">{title}</p>
        <div className="mt-1.5 space-y-[3px]">
          {SLOTS.map((s) => {
            const p = squad[s.id];
            return (
              <div key={s.id} className="flex items-baseline gap-2 text-[11px] leading-tight">
                <span className="w-8 shrink-0 text-[9px] uppercase tracking-wider text-gold">
                  {s.label}
                </span>
                <span
                  className={`min-w-0 flex-1 truncate ${
                    p ? "text-foreground/90" : "text-muted-foreground/50"
                  }`}
                >
                  {p ? p.name : "—"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-[9px] uppercase tracking-[0.3em] text-gold-soft/70">Club Cores</p>
        {shown.length === 0 ? (
          <p className="mt-2 text-[10px] text-muted-foreground/60">—</p>
        ) : (
          <div className="mt-1.5 space-y-[3px]">
            {shown.map((c) => {
              const club = UCL_CLUB_BY_ID[c.clubId];
              return (
                <div key={c.clubId} className="flex items-center gap-1.5 text-[11px] leading-tight">
                  <Crest
                    src={club?.crestAsset ?? ""}
                    alt={club?.displayName ?? c.clubId}
                    size={13}
                  />
                  <span className="min-w-0 flex-1 truncate text-foreground/85">
                    {club?.displayName ?? c.clubId}
                  </span>
                  <span className="shrink-0 text-gold">×{c.count}</span>
                </div>
              );
            })}
            {hidden > 0 && <p className="text-[9px] text-muted-foreground">+{hidden} more</p>}
          </div>
        )}
      </div>
    </div>
  );
}
