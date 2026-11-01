import { SLOTS, type Squad } from "@/game/engine";
import { Crest } from "@/components/Crest";
import { Flag } from "@/components/Flag";
import { representedSquadCrests } from "@/game/ucl/primary";
import { traitOf } from "@/game/ucl/traits";

export function Pitch({
  squad,
  compact = false,
  badges,
  ucl = false,
}: {
  squad: Squad;
  compact?: boolean;
  badges?: Record<string, string>;
  ucl?: boolean;
}) {
  const crests = ucl ? representedSquadCrests(squad) : {};
  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-border ${compact ? "aspect-[3/4]" : "aspect-[3/4] sm:aspect-[4/5]"}`}
      style={{
        background:
          "radial-gradient(120% 80% at 50% 0%, oklch(0.32 0.06 150 / 55%), oklch(0.14 0.02 200 / 95%))",
      }}
    >
      <div className="pointer-events-none absolute inset-3 rounded-lg border border-white/10" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[18%] w-[26%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
      {SLOTS.map((s) => {
        const p = squad[s.id];
        const crest = p && ucl ? crests[p.id] : null;
        return (
          <div
            key={s.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: compact ? "26%" : "22%" }}
          >
            <div
              className={`mx-auto flex items-center justify-center rounded-full border text-[10px] font-semibold transition-all ${
                p
                  ? "border-gold/60 bg-background/80"
                  : "border-dashed border-border bg-background/40"
              } ${compact ? "h-7 w-7" : "h-9 w-9"}`}
            >
              {p ? (
                crest ? (
                  <Crest src={crest} alt={p.club} size={compact ? 16 : 20} />
                ) : ucl ? (
                  s.label
                ) : (
                  <Flag nation={p.nation} size={compact ? 16 : 20} />
                )
              ) : (
                s.label
              )}
            </div>
            {p && (
              <div className="mt-1 truncate text-[9px] leading-tight text-foreground/85 sm:text-[10px]">
                {p.name.split(" ").slice(-1)[0]}
                {ucl && traitOf(p)?.emoji}
              </div>
            )}
            {p && badges?.[p.id] && (
              <div className="text-[9px] leading-tight sm:text-[11px]">{badges[p.id]}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
