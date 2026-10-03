import { useState } from "react";
import { Crest } from "@/components/Crest";
import { Flag } from "@/components/Flag";
import { Pitch } from "@/components/Pitch";
import { UclLineupPanel } from "@/components/UclLineupPanel";
import { SLOTS, type Squad, type SlotId } from "@/game/engine";
import type { Player } from "@/game/data";
import { uclTeamCrest } from "@/game/ucl/adapter";

export function OpponentRibbon({
  name,
  squad,
  ucl = false,
}: {
  name: string;
  squad: Squad;
  ucl?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const entries = (Object.entries(squad) as [SlotId, Player][]).sort(
    (a, b) => SLOTS.findIndex((s) => s.id === a[0]) - SLOTS.findIndex((s) => s.id === b[0]),
  );

  return (
    <>
      <div className="glass-card rounded-lg px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[9px] uppercase tracking-[0.3em] text-gold-soft/70">
            {name} · XI
          </p>
          <button
            onClick={() => setOpen(true)}
            aria-label={`Show ${name}'s formation`}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-gold/40 text-[11px] text-gold transition-colors hover:bg-gold/10"
          >
            ⚽
          </button>
        </div>
        {entries.length === 0 ? (
          <p className="mt-1 text-[11px] text-foreground/45">No picks yet</p>
        ) : (
          <div className="mt-1.5 flex gap-2 overflow-x-auto pb-1">
            {entries.map(([slot, p]) => {
              const crest = ucl ? uclTeamCrest(p) : null;
              return (
                <div
                  key={slot}
                  className="animate-pop flex shrink-0 items-center gap-1.5 rounded-full border border-border/70 bg-background/40 px-2 py-1"
                >
                  {crest ? (
                    <Crest src={crest} alt={p.club} size={16} />
                  ) : (
                    <Flag nation={p.nation} size={16} />
                  )}
                  <span className="max-w-[92px] truncate text-[11px] text-foreground/85">
                    {p.name.split(" ").slice(-1)[0]}
                  </span>
                  <span className="text-[9px] uppercase tracking-widest text-gold">
                    {SLOTS.find((s) => s.id === slot)!.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="animate-fade-fast fixed inset-0 z-50 flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card animate-pop w-full max-w-sm rounded-xl p-5"
          >
            <p className="text-[10px] uppercase tracking-[0.35em] text-gold">{name}&apos;s XI</p>
            <div className="mt-3">
              {ucl ? (
                <UclLineupPanel squad={squad} title={`${name}'s XI`} />
              ) : (
                <Pitch squad={squad} />
              )}
            </div>
            <button
              onClick={() => setOpen(false)}
              className="mt-4 w-full text-[10px] uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-gold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
