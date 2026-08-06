import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import stadium from "@/assets/stadium-night.jpg";
import { Flag } from "@/components/Flag";
import { fetchLegends, type Legend } from "@/lib/legends";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Football History — The Comeback" },
      {
        name: "description",
        content: "The honour roll of everyone who overturned the five-goal deficit and wrote their name into football history.",
      },
      { property: "og:title", content: "Football History — The Comeback" },
      { property: "og:description", content: "An honour roll of the few who completed the impossible comeback." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: History,
});

function History() {
  const [entries, setEntries] = useState<Legend[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetchLegends()
      .then(setEntries)
      .catch(() => setFailed(true));
  }, []);

  return <HistoryView entries={entries} failed={failed} />;
}

const MEDALS = [
  { label: "First place", from: "#F7DFA0", to: "#C99A34" },
  { label: "Second place", from: "#EDEFF3", to: "#9AA3AE" },
  { label: "Third place", from: "#EBC49A", to: "#A0672F" },
];

function Medal({ rank }: { rank: number }) {
  const m = MEDALS[rank];
  return (
    <span
      role="img"
      aria-label={m.label}
      title={m.label}
      className="mx-auto block h-4 w-4 rounded-full ring-1 ring-inset ring-background/50"
      style={{ background: `linear-gradient(150deg, ${m.from}, ${m.to})` }}
    />
  );
}

function HistoryView({ entries, failed }: { entries: Legend[] | null; failed: boolean }) {
  return (
    <main className="relative min-h-screen">
      <img
        src={stadium}
        alt=""
        loading="lazy"
        width={1920}
        height={1088}
        className="fixed inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="fixed inset-0" style={{ background: "var(--gradient-night)" }} />

      <div className="relative z-10 mx-auto max-w-md px-5 py-12">
        <div className="animate-screen text-center">
          <p className="text-[10px] uppercase tracking-[0.45em] text-gold-soft/70">Hall of Legends</p>
          <h1 className="text-gradient-gold mt-3 font-display text-4xl font-black leading-tight">
            FOOTBALL HISTORY
          </h1>
          <p className="mt-3 text-xs leading-relaxed text-foreground/60">
            Few have completed this challenge. These are their names.
          </p>
        </div>

        <div className="mt-10 space-y-2">
          {entries && entries.length > 0 && (
            <div className="grid grid-cols-[1.25rem_minmax(0,0.8fr)_4.25rem_minmax(0,1.2fr)] items-end gap-1.5 px-3 pb-1 text-[7px] uppercase tracking-[0.08em] text-muted-foreground/80 sm:gap-3 sm:px-4 sm:text-[9px] sm:tracking-[0.18em]">
              <span className="text-center">#</span>
              <span className="min-w-0">Legend</span>
              <span className="text-center">Comebacks</span>
              <span className="min-w-0">Fav Player</span>
            </div>
          )}
          {entries === null && !failed && (
            <p className="text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              Opening the records…
            </p>
          )}
          {failed && (
            <p className="text-center text-[11px] text-muted-foreground">The records are unavailable right now.</p>
          )}
          {entries?.length === 0 && (
            <p className="text-center text-[11px] text-muted-foreground">
              No one has completed the comeback yet. Be the first.
            </p>
          )}
          {entries?.map((e, i) => (
            <div
              key={e.legend_name}
              style={{ animationDelay: `${Math.min(i * 45, 800)}ms` }}
              className="animate-event grid grid-cols-[1.25rem_minmax(0,0.8fr)_4.25rem_minmax(0,1.2fr)] items-center gap-1.5 rounded-lg border border-border/60 bg-background/40 px-3 py-3 sm:gap-3 sm:px-4"
            >
              <span className="text-center font-display text-[12px] font-bold text-muted-foreground">
                {i < 3 ? <Medal rank={i} /> : i + 1}
              </span>
              <span className="min-w-0 truncate font-display text-xs font-bold text-foreground sm:text-sm">
                {e.legend_name}
              </span>
              <span className="text-center font-display text-sm font-bold text-gold">
                ×{e.comeback_count}
              </span>
              <span className="flex min-w-0 items-center gap-1.5 text-[10px] text-muted-foreground sm:gap-2 sm:text-[11px]">
                <span className="shrink-0"><Flag nation={e.favourite_player_nation} size={16} /></span>
                <span className="min-w-0 truncate">{e.favourite_player_name}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="mt-10 space-y-3">
          <Link to="/play" className="btn-gold block rounded-md py-4 text-center font-display text-sm font-bold uppercase">
            Make History
          </Link>
          <Link to="/" className="btn-ghost-gold block rounded-md py-3 text-center text-[11px] font-medium uppercase">
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}