import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import stadium from "@/assets/stadium-night.jpg";
import { Pitch } from "@/components/Pitch";
import type { Player, Team } from "@/game/data";
import { Flag } from "@/components/Flag";
import {
  SLOTS,
  generateDraft,
  outcomeCopy,
  simulateMatch,
  slotsForPlayer,
  strengthOf,
  type MatchEvent,
  type MatchResult,
  type SlotId,
  type Squad,
} from "@/game/engine";

export const Route = createFileRoute("/play")({
  head: () => ({
    meta: [
      { title: "The Draft — Eleven for Glory" },
      {
        name: "description",
        content: "Pick one player from each of eleven iconic squads and chase a 5-0 comeback.",
      },
      { property: "og:title", content: "The Draft — Eleven for Glory" },
      { property: "og:description", content: "Eleven picks. One impossible night." },
    ],
  }),
  component: Play,
});

type Phase = "draft" | "review" | "match" | "end";

function Rating({ value }: { value: number }) {
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold"
      style={{ background: "oklch(0.86 0.16 92)", color: "#000" }}
    >
      {value}
    </span>
  );
}

function Play() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [round, setRound] = useState(0);
  const [squad, setSquad] = useState<Squad>({});
  const [picking, setPicking] = useState<Player | null>(null);
  const [phase, setPhase] = useState<Phase>("draft");
  const [result, setResult] = useState<MatchResult | null>(null);
  const [gameKey, setGameKey] = useState(0);

  useEffect(() => {
    setTeams(generateDraft());
    setRound(0);
    setSquad({});
    setPicking(null);
    setPhase("draft");
    setResult(null);
  }, [gameKey]);

  const strength = useMemo(() => strengthOf(squad), [squad]);

  if (!teams) {
    return <Shell><p className="text-sm text-muted-foreground">Preparing the draft…</p></Shell>;
  }

  const team = teams[round];

  const confirm = (slot: SlotId) => {
    if (!picking) return;
    const next = { ...squad, [slot]: picking };
    setSquad(next);
    setPicking(null);
    if (round === 10) setPhase("review");
    else setRound(round + 1);
  };

  if (phase === "draft") {
    return (
      <Shell>
        <div className="mb-5 flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-[0.35em] text-gold-soft/70">
            Round {round + 1} / 11
          </span>
          <span className="text-[10px] uppercase tracking-[0.35em] text-muted-foreground">
            Aggregate 0–5
          </span>
        </div>
        <div className="h-px w-full bg-border">
          <div className="h-px bg-gold transition-all" style={{ width: `${(round / 11) * 100}%` }} />
        </div>

        <div key={team.id} className="animate-rise mt-6">
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">{team.club}</h1>
          <p className="text-xs uppercase tracking-[0.3em] text-gold">{team.season}</p>

          <div className="mt-5 grid gap-2">
            {team.players.map((p) => {
              const fits = slotsForPlayer(p, squad);
              const disabled = fits.length === 0;
              return (
                <button
                  key={p.id}
                  disabled={disabled}
                  onClick={() => setPicking(p)}
                  className={`glass-card flex items-center gap-3 rounded-lg px-3 py-3 text-left transition-all ${
                    disabled ? "opacity-35" : "hover:border-gold/60 hover:bg-secondary/40"
                  }`}
                >
                  <Flag nation={p.nation} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">{p.name}</span>
                    <span className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      {p.positions.join(" · ")} · {p.nation}
                    </span>
                  </span>
                  <Rating value={p.ovr} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <p className="mb-2 text-[10px] uppercase tracking-[0.35em] text-muted-foreground">Your XI</p>
          <div className="mx-auto max-w-[260px]">
            <Pitch squad={squad} compact />
          </div>
        </div>

        {picking && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-4 backdrop-blur-sm sm:items-center">
            <div className="glass-card animate-rise w-full max-w-sm rounded-xl p-6">
              <p className="text-[10px] uppercase tracking-[0.35em] text-gold">Select position</p>
              <div className="mt-3 flex items-center gap-3">
                <Flag nation={picking.nation} size={28} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg font-bold">{picking.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {picking.club} {picking.season}
                  </p>
                </div>
                <Rating value={picking.ovr} />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                {slotsForPlayer(picking, squad).map((s) => (
                  <button
                    key={s}
                    onClick={() => confirm(s)}
                    className="btn-gold rounded-md py-3 font-display text-xs font-bold uppercase"
                  >
                    {SLOTS.find((x) => x.id === s)!.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPicking(null)}
                className="mt-4 w-full text-[10px] uppercase tracking-[0.3em] text-muted-foreground hover:text-gold"
              >
                Back
              </button>
            </div>
          </div>
        )}
      </Shell>
    );
  }

  if (phase === "review") {
    return (
      <Shell>
        <h1 className="text-gradient-gold font-display text-3xl font-bold">Your XI</h1>
        <p className="mt-1 text-xs uppercase tracking-[0.3em] text-muted-foreground">Second leg · 0–5 down</p>
        <div className="animate-rise mt-6">
          <Pitch squad={squad} />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Stat label="Team Rating" value={strength.rating} />
          <Stat label="Chemistry" value={strength.chem} />
        </div>
        <div className="mt-4 space-y-2">
          {(Object.entries(squad) as [SlotId, Player][])
            .sort((a, b) => SLOTS.findIndex((s) => s.id === a[0]) - SLOTS.findIndex((s) => s.id === b[0]))
            .map(([slot, p]) => (
              <div key={slot} className="flex items-center gap-3 rounded-md border border-border/60 px-3 py-2">
                <span className="w-8 text-[10px] uppercase tracking-widest text-gold">
                  {SLOTS.find((s) => s.id === slot)!.label}
                </span>
                <Flag nation={p.nation} size={20} />
                <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span>
                <Rating value={p.ovr} />
              </div>
            ))}
        </div>
        <button
          onClick={() => {
            setResult(simulateMatch(squad));
            setPhase("match");
          }}
          className="btn-gold mt-8 w-full rounded-md py-4 font-display text-sm font-bold uppercase"
        >
          Simulate
        </button>
      </Shell>
    );
  }

  if (phase === "match" && result) {
    return <MatchView result={result} onDone={() => setPhase("end")} />;
  }

  if (phase === "end" && result) {
    return (
      <EndScreen
        result={result}
        squad={squad}
        rating={strength.rating}
        chem={strength.chem}
        onAgain={() => setGameKey((k) => k + 1)}
      />
    );
  }

  return null;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-screen">
      <img src={stadium} alt="" loading="lazy" width={1920} height={1088} className="fixed inset-0 h-full w-full object-cover opacity-25" />
      <div className="fixed inset-0" style={{ background: "var(--gradient-night)" }} />
      <div className="relative z-10 mx-auto max-w-md px-5 py-10">{children}</div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass-card rounded-lg px-4 py-3 text-center">
      <p className="text-[9px] uppercase tracking-[0.3em] text-muted-foreground">{label}</p>
      <p className="text-gradient-gold font-display text-3xl font-bold">{value}</p>
    </div>
  );
}

function MatchView({ result, onDone }: { result: MatchResult; onDone: () => void }) {
  const [shown, setShown] = useState<MatchEvent[]>([]);
  const [clock, setClock] = useState(0);

  useEffect(() => {
    let i = 0;
    const total = result.extraTime || result.shootout ? 120 : 90;
    const tick = setInterval(() => {
      setClock((c) => {
        const next = c + 2;
        while (i < result.events.length && result.events[i].minute <= next) {
          const ev = result.events[i];
          setShown((s) => [ev, ...s]);
          i++;
        }
        if (next >= total) {
          clearInterval(tick);
          setShown((s) => (i < result.events.length ? [...result.events.slice(i).reverse(), ...s] : s));
          setTimeout(onDone, 2200);
          return total;
        }
        return next;
      });
    }, 130);
    return () => clearInterval(tick);
  }, [result, onDone]);

  const us = shown.find((e) => e.kind !== "info")?.us ?? 0;
  const live = shown[0];
  const scoreUs = live ? Math.max(...shown.map((e) => e.us)) : 0;
  const scoreThem = live ? Math.max(...shown.map((e) => e.them)) : 0;
  void us;

  return (
    <Shell>
      <div className="glass-card animate-glow sticky top-4 z-20 rounded-xl px-5 py-4 text-center">
        <p className="text-[9px] uppercase tracking-[0.35em] text-muted-foreground">Second Leg · {clock}'</p>
        <p className="text-gradient-gold mt-1 font-display text-4xl font-bold">
          {scoreUs} – {scoreThem}
        </p>
        <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-gold-soft/80">
          Aggregate {scoreUs} – {scoreThem + 5}
        </p>
      </div>

      <div className="mt-6 space-y-2">
        {shown.map((e, i) => (
          <div
            key={`${e.minute}-${i}-${e.text}`}
            className="animate-rise flex gap-3 rounded-lg border border-border/50 bg-background/40 px-3 py-3"
          >
            <span className="w-9 shrink-0 font-display text-xs text-gold">{e.minute}'</span>
            <span>{e.icon}</span>
            <span className="flex-1 text-[13px] leading-snug text-foreground/85">{e.text}</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function EndScreen({
  result,
  squad,
  rating,
  chem,
  onAgain,
}: {
  result: MatchResult;
  squad: Squad;
  rating: number;
  chem: number;
  onAgain: () => void;
}) {
  const copy = useMemo(() => outcomeCopy(result), [result]);
  const [revealButtons, setRevealButtons] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setRevealButtons(true), 2600);
    return () => clearTimeout(t);
  }, []);

  return (
    <Shell>
      <div className="animate-rise text-center">
        <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Full Time</p>
        <h1 className="text-gradient-gold mt-3 font-display text-4xl font-black leading-tight">{copy.title}</h1>
        <p className="mt-3 text-sm text-foreground/70">{copy.sub}</p>
      </div>

      <div className="glass-card mt-8 rounded-xl p-5 text-center">
        <p className="text-[9px] uppercase tracking-[0.3em] text-muted-foreground">Second Leg</p>
        <p className="font-display text-3xl font-bold">
          {result.us} – {result.them}
        </p>
        <p className="mt-3 text-[9px] uppercase tracking-[0.3em] text-muted-foreground">Aggregate</p>
        <p className="text-gradient-gold font-display text-2xl font-bold">
          {result.us} – {result.them + 5}
        </p>
        {result.shootout && (
          <>
            <p className="mt-3 text-[9px] uppercase tracking-[0.3em] text-muted-foreground">Penalties</p>
            <p className="font-display text-2xl font-bold">
              {result.shootout.us} – {result.shootout.them}
            </p>
          </>
        )}
      </div>

      <Section title="Man of the Match">
        <div className="flex items-center gap-3 rounded-md border border-gold/40 px-3 py-3">
          <Flag nation={result.motm.nation} />
          <span className="min-w-0 flex-1 truncate text-sm">{result.motm.name}</span>
          <Rating value={result.motm.ovr} />
        </div>
      </Section>

      <Section title="Match Timeline">
        <div className="space-y-1.5">
          {result.events
            .filter((e) => e.kind !== "info")
            .map((e, i) => (
              <div key={i} className="flex gap-3 text-[12px] text-foreground/80">
                <span className="w-8 shrink-0 font-display text-gold">{e.minute}'</span>
                <span>{e.icon}</span>
                <span className="flex-1 leading-snug">{e.text}</span>
              </div>
            ))}
        </div>
      </Section>

      {result.oppScorers.length > 0 && (
        <Section title="Opposition Scorers">
          <p className="text-sm text-foreground/75">{result.oppScorers.join(", ")}</p>
        </Section>
      )}

      <Section title="Your XI">
        <Pitch squad={squad} />
        <div className="mt-4 space-y-2">
          {(Object.entries(squad) as [SlotId, Player][])
            .sort((a, b) => SLOTS.findIndex((s) => s.id === a[0]) - SLOTS.findIndex((s) => s.id === b[0]))
            .map(([slot, p]) => (
              <div key={slot} className="flex items-center gap-3 rounded-md border border-border/60 px-3 py-2">
                <span className="w-8 text-[10px] uppercase tracking-widest text-gold">
                  {SLOTS.find((s) => s.id === slot)!.label}
                </span>
                <Flag nation={p.nation} size={20} />
                <span className="min-w-0 flex-1 truncate text-sm">
                  {p.name}
                  <span className="block text-[10px] text-muted-foreground">{p.nation}</span>
                </span>
                <Rating value={p.ovr} />
              </div>
            ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Stat label="Team Rating" value={rating} />
          <Stat label="Chemistry" value={chem} />
        </div>
      </Section>

      {revealButtons && (
        <div className="animate-rise mt-10 space-y-3">
          <button
            onClick={onAgain}
            className="btn-gold w-full rounded-md py-4 font-display text-sm font-bold uppercase"
          >
            Make History Again
          </button>
          <Link
            to="/"
            className="btn-ghost-gold block rounded-md py-3 text-center text-[11px] font-medium uppercase"
          >
            Home
          </Link>
        </div>
      )}
    </Shell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-[10px] uppercase tracking-[0.35em] text-gold-soft/70">{title}</h2>
      {children}
    </section>
  );
}