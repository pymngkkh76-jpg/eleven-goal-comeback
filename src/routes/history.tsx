import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import stadium from "@/assets/stadium-night.jpg";
import { Flag } from "@/components/Flag";
import { fetchHistory, type HistoryEntry } from "@/lib/history";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Football History — Eleven for Glory" },
      {
        name: "description",
        content: "The honour roll of everyone who overturned the five-goal deficit and wrote their name into football history.",
      },
      { property: "og:title", content: "Football History — Eleven for Glory" },
      { property: "og:description", content: "An honour roll of the few who completed the impossible comeback." },
    ],
  }),
  component: History,
});

function History() {
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetchHistory()
      .then(setEntries)
      .catch(() => setFailed(true));
  }, []);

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
              key={e.id}
              style={{ animationDelay: `${Math.min(i * 45, 800)}ms` }}
              className="animate-event flex items-center gap-3 rounded-lg border border-border/60 bg-background/40 px-4 py-3"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-sm font-bold text-foreground">{e.username}</span>
                <span className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="text-gold">⭐</span>
                  <Flag nation={e.motm_nation} size={16} />
                  <span className="truncate">{e.motm_name}</span>
                </span>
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