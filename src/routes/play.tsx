import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import stadium from "@/assets/stadium-night.jpg";
import { Pitch } from "@/components/Pitch";
import type { Player, Team } from "@/game/data";
import { Flag } from "@/components/Flag";
import { ClaimPlace } from "@/components/ClaimPlace";
import { ShareResult } from "@/components/ShareResult";
import { LegendMeter } from "@/components/LegendMeter";
import { recordDraft } from "@/lib/draftAnalytics";
import {
  SLOTS,
  availableSlots,
  generateDraft,
  outcomeCopy,
  simulateMatch,
  strengthOf,
  type Contribution,
  type MatchEvent,
  type MatchResult,
  type SlotId,
  type Squad,
} from "@/game/engine";

export const Route = createFileRoute("/play")({
  head: () => ({
    meta: [
      { title: "The Draft — The Comeback" },
      {
        name: "description",
        content: "Pick one player from each of eleven iconic squads and chase a 5-0 comeback.",
      },
      { property: "og:title", content: "The Draft — The Comeback" },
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

function badgeFor(c: Contribution | undefined, isMotm: boolean) {
  if (!c) return isMotm ? "⭐" : "";
  let out = "⚽".repeat(Math.min(c.goals, 4));
  out += "👟".repeat(Math.min(c.assists, 3));
  if (c.red && c.yellow > 0) out += "🟨🟥";
  else if (c.red) out += "🟥";
  else if (c.yellow > 0) out += "🟨";
  if (c.saves >= 3) out += "🧤";
  if (isMotm) out += "⭐";
  return out;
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
  const usedNames = useMemo(
    () => new Set((Object.values(squad) as Player[]).map((p) => p.name)),
    [squad],
  );

  const loggedRef = useRef(false);
  useEffect(() => {
    loggedRef.current = false;
  }, [gameKey]);
  useEffect(() => {
    if (phase !== "review" || loggedRef.current || !teams) return;
    loggedRef.current = true;
    const count = (t: string) => teams.filter((x) => x.tier === t).length;
    recordDraft({
      rating: strength.rating,
      chem: strength.chem,
      legendary: count("legendary"),
      exceptional: count("exceptional"),
      verygood: count("verygood"),
      okayAverage: count("okay") + count("average"),
    });
  }, [phase, teams, strength]);

  if (!teams) {
    return <Shell><p className="text-sm text-muted-foreground">Preparing the draft…</p></Shell>;
  }

  const team = teams[round];
  const future = teams.slice(round + 1);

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
        <div key="draft" className="animate-screen">
          <div className="mb-5 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.35em] text-gold-soft/70">
              Round {round + 1} / 11
            </span>
            <span className="text-[10px] uppercase tracking-[0.35em] text-muted-foreground">
              Aggregate 0–5
            </span>
          </div>
          <div className="h-px w-full bg-border">
            <div className="h-px bg-gold transition-all duration-500" style={{ width: `${(round / 11) * 100}%` }} />
          </div>

          <div key={team.id} className="animate-screen mt-6">
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">{team.club}</h1>
            <p className="text-xs uppercase tracking-[0.3em] text-gold">{team.season}</p>

            <div className="mt-5 grid gap-2">
              {team.players.map((p, i) => {
                const taken = usedNames.has(p.name);
                const fits = taken ? [] : availableSlots(p, squad, future, usedNames);
                const disabled = fits.length === 0;
                return (
                  <button
                    key={p.id}
                    disabled={disabled}
                    onClick={() => setPicking(p)}
                    style={{ animationDelay: `${i * 28}ms` }}
                    aria-disabled={disabled}
                    className={`glass-card animate-screen flex items-center gap-3 rounded-lg px-3 py-3 text-left transition-all duration-300 ${
                      disabled
                        ? "pointer-events-none cursor-not-allowed border-border/60 bg-muted/10 opacity-45 shadow-none grayscale [&_*]:!text-muted-foreground"
                        : "hover:-translate-y-0.5 hover:border-gold/60 hover:bg-secondary/40"
                    }`}
                  >
                    <Flag nation={p.nation} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">{p.name}</span>
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                        {taken ? "Already Selected" : disabled ? "Unavailable" : `${p.positions.join(" · ")} · ${p.nation}`}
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
        </div>

        {picking && (
          <div className="animate-fade-fast fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-4 backdrop-blur-sm sm:items-center">
            <div className="glass-card animate-pop w-full max-w-sm rounded-xl p-6">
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
                {availableSlots(picking, squad, future, usedNames).map((s, i) => (
                  <button
                    key={s}
                    onClick={() => confirm(s)}
                    style={{ animationDelay: `${80 + i * 60}ms` }}
                    className="btn-gold animate-screen rounded-md py-3 font-display text-xs font-bold uppercase"
                  >
                    {SLOTS.find((x) => x.id === s)!.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPicking(null)}
                className="mt-4 w-full text-[10px] uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-gold"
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
        <div key="review" className="animate-screen">
          <h1 className="text-gradient-gold font-display text-3xl font-bold">Your XI</h1>
          <p className="mt-1 text-xs uppercase tracking-[0.3em] text-muted-foreground">Second leg · 0–5 down</p>
          <div className="animate-screen mt-6" style={{ animationDelay: "120ms" }}>
            <Pitch squad={squad} />
          </div>
          <div className="animate-screen mt-6 grid grid-cols-2 gap-3" style={{ animationDelay: "300ms" }}>
            <Stat label="Team Rating" value={strength.rating} />
            <Stat label="Chemistry" value={strength.chem} />
          </div>
          <div className="animate-screen" style={{ animationDelay: "380ms" }}>
            <LegendMeter rating={strength.rating} chem={strength.chem} />
          </div>
          <div className="mt-4 space-y-2">
            {(Object.entries(squad) as [SlotId, Player][])
              .sort((a, b) => SLOTS.findIndex((s) => s.id === a[0]) - SLOTS.findIndex((s) => s.id === b[0]))
              .map(([slot, p], i) => (
                <div
                  key={slot}
                  style={{ animationDelay: `${360 + i * 45}ms` }}
                  className="animate-screen flex items-center gap-3 rounded-md border border-border/60 px-3 py-2"
                >
                  <span className="w-10 text-[10px] uppercase tracking-widest text-gold">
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
        </div>
      </Shell>
    );
  }

  if (phase === "match" && result) {
    return <MatchView key="match" result={result} onDone={() => setPhase("end")} />;
  }

  if (phase === "end" && result) {
    return (
      <EndScreen
        key="end"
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
  const [fullTime, setFullTime] = useState(false);
  const skipRef = useRef(false);

  useEffect(() => {
    let i = 0;
    let minute = 0;
    const total = result.extraTime || result.shootout ? 120 : 90;
    // ~9s for 90', ~12s to 120', plus the full-time beat before the result
    const step = 2;
    const interval = 200;
    let timer: ReturnType<typeof setInterval>;
    let endTimer: ReturnType<typeof setTimeout>;

    const finish = () => {
      clearInterval(timer);
      setShown((s) => (i < result.events.length ? [...result.events.slice(i).reverse(), ...s] : s));
      setClock(total);
      setFullTime(true);
      endTimer = setTimeout(onDone, skipRef.current ? 500 : result.shootout ? 3200 : 1800);
    };

    timer = setInterval(() => {
      if (skipRef.current) return finish();
      minute += step;
      setClock(minute);
      while (i < result.events.length && result.events[i].minute <= minute) {
        const ev = result.events[i];
        setShown((s) => [ev, ...s]);
        i++;
      }
      if (minute >= total) finish();
    }, interval);

    return () => {
      clearInterval(timer);
      clearTimeout(endTimer);
    };
  }, [result, onDone]);

  const scoreUs = shown.length ? Math.max(...shown.map((e) => e.us), 0) : 0;
  const scoreThem = shown.length ? Math.max(...shown.map((e) => e.them), 0) : 0;

  return (
    <div onClick={() => (skipRef.current = true)}>
      <Shell>
        <div className="glass-card animate-glow sticky top-4 z-20 rounded-xl px-5 py-4 text-center">
          <p className="text-[9px] uppercase tracking-[0.35em] text-muted-foreground">
            {fullTime ? "Full Time" : `Second Leg · ${clock}'`}
          </p>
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
              key={`${e.minute}-${shown.length - i}-${e.text}`}
              className="animate-event flex gap-3 rounded-lg border border-border/50 bg-background/40 px-3 py-3"
            >
              <span className="w-9 shrink-0 font-display text-xs text-gold">{e.minute}'</span>
              <span>{e.icon}</span>
              <span className="flex-1 text-[13px] leading-snug text-foreground/85">{e.text}</span>
            </div>
          ))}
        </div>

        {!fullTime && (
          <p className="mt-6 text-center text-[9px] uppercase tracking-[0.3em] text-muted-foreground">
            Tap to skip ahead
          </p>
        )}
      </Shell>
    </div>
  );
}

const END_STEPS = 7; // title, score, motm, timeline, scorers, XI, buttons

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
  const [step, setStep] = useState(0);
  const [claimed, setClaimed] = useState(false);

  useEffect(() => {
    if (step >= END_STEPS) return;
    const t = setTimeout(() => setStep((s) => s + 1), step === 0 ? 700 : 900);
    return () => clearTimeout(t);
  }, [step]);

  const skip = useCallback(() => setStep(END_STEPS), []);
  const badges = useMemo(() => {
    const map: Record<string, string> = {};
    (Object.values(squad) as Player[]).forEach((p) => {
      const b = badgeFor(result.contributions[p.id], p.id === result.motm.id);
      if (b) map[p.id] = b;
    });
    return map;
  }, [squad, result]);

  const show = (n: number) => step >= n;

  return (
    <div onClick={skip}>
      <Shell>
        <div className="animate-screen text-center">
          <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Full Time</p>
          {show(1) && (
            <>
              <h1 className="text-gradient-gold animate-screen mt-3 font-display text-4xl font-black leading-tight">
                {copy.title}
              </h1>
              <p className="animate-screen mt-3 text-sm text-foreground/70">{copy.sub}</p>
            </>
          )}
        </div>

        {show(2) && (
          <div className="glass-card animate-screen mt-8 rounded-xl p-5 text-center">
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
        )}

        {show(3) && (
          <Section title="Man of the Match">
            <div className="animate-screen flex items-center gap-3 rounded-md border border-gold/40 px-3 py-3">
              <Flag nation={result.motm.nation} />
              <span className="min-w-0 flex-1 truncate text-sm">
                {result.motm.name}
                <span className="block text-[10px] text-muted-foreground">
                  {badges[result.motm.id] || "⭐"}
                </span>
              </span>
              <Rating value={result.motm.ovr} />
            </div>
          </Section>
        )}

        {show(4) && (
          <Section title="Match Timeline">
            <div className="space-y-1.5">
              {result.events
                .filter((e) => e.kind !== "info")
                .map((e, i) => (
                  <div
                    key={i}
                    style={{ animationDelay: `${Math.min(i * 55, 900)}ms` }}
                    className="animate-event flex gap-3 text-[12px] text-foreground/80"
                  >
                    <span className="w-8 shrink-0 font-display text-gold">{e.minute}'</span>
                    <span>{e.icon}</span>
                    <span className="flex-1 leading-snug">{e.text}</span>
                  </div>
                ))}
            </div>
          </Section>
        )}

        {show(5) && (
          <Section title="Goalscorers">
            <div className="animate-screen grid gap-4 sm:grid-cols-2">
              <ScorerList title="Your XI" lines={result.ourScorers} />
              <ScorerList title="Opposition" lines={result.oppScorers} />
            </div>
          </Section>
        )}

        {show(6) && (
          <Section title="Your XI">
            <div className="animate-screen">
              <Pitch squad={squad} badges={badges} />
            </div>
            <div className="mt-4 space-y-2">
              {(Object.entries(squad) as [SlotId, Player][])
                .sort((a, b) => SLOTS.findIndex((s) => s.id === a[0]) - SLOTS.findIndex((s) => s.id === b[0]))
                .map(([slot, p], i) => (
                  <div
                    key={slot}
                    style={{ animationDelay: `${i * 60}ms` }}
                    className="animate-event flex items-center gap-3 rounded-md border border-border/60 px-3 py-2"
                  >
                    <span className="w-10 text-[10px] uppercase tracking-widest text-gold">
                      {SLOTS.find((s) => s.id === slot)!.label}
                    </span>
                    <Flag nation={p.nation} size={20} />
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {p.name}
                      <span className="block text-[10px] text-muted-foreground">{p.nation}</span>
                    </span>
                    <span className="text-[12px]">{badges[p.id]}</span>
                    <Rating value={p.ovr} />
                  </div>
                ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Stat label="Team Rating" value={rating} />
              <Stat label="Chemistry" value={chem} />
            </div>
          </Section>
        )}

        {show(END_STEPS) ? (
          <div className="animate-screen mt-10 space-y-3">
            {result.won && !claimed && (
              <ClaimPlace
                motmName={result.motm.name}
                motmNation={result.motm.nation}
                onClaimed={() => setClaimed(true)}
              />
            )}
            {result.won && claimed && (
              <p className="animate-screen pb-2 text-center text-[10px] uppercase tracking-[0.3em] text-gold">
                Your name is written into history
              </p>
            )}
            <button
              onClick={onAgain}
              className="btn-gold w-full rounded-md py-4 font-display text-sm font-bold uppercase"
            >
              Make History Again
            </button>
            <ShareResult
              result={result}
              squad={squad}
              rating={rating}
              chem={chem}
              headline={copy.title}
            />
            <Link
              to="/history"
              className="btn-ghost-gold block rounded-md py-3 text-center text-[11px] font-medium uppercase"
            >
              Football History
            </Link>
            <Link
              to="/"
              className="btn-ghost-gold block rounded-md py-3 text-center text-[11px] font-medium uppercase"
            >
              Home
            </Link>
          </div>
        ) : (
          <p className="mt-10 text-center text-[9px] uppercase tracking-[0.3em] text-muted-foreground">
            Tap to reveal everything
          </p>
        )}
      </Shell>
    </div>
  );
}

function ScorerList({ title, lines }: { title: string; lines: { name: string; minutes: number[] }[] }) {
  return (
    <div>
      <p className="mb-2 text-[9px] uppercase tracking-[0.3em] text-muted-foreground">{title}</p>
      {lines.length === 0 ? (
        <p className="text-[12px] text-foreground/50">No goals</p>
      ) : (
        <div className="space-y-1.5">
          {lines.map((l) => (
            <div key={l.name} className="flex gap-2 text-[13px] text-foreground/85">
              <span>⚽</span>
              <span className="min-w-0 flex-1 truncate">{l.name}</span>
              <span className="font-display text-gold">{l.minutes.map((m) => `${m}'`).join(" ")}</span>
            </div>
          ))}
        </div>
      )}
    </div>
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
