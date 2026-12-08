import { TEAMS, type Player } from "./data";
import {
  teamScore,
  teamScoreWithChem,
  type Contribution,
  type EventKind,
  type MatchEvent,
  type MatchResult,
  type ScorerLine,
  type SlotId,
  type Squad,
} from "./engine";
import { uclStrengthOf } from "./ucl/adapter";
import { opportunityMultiplier, traitConversion } from "./ucl/traits";
import { UCL_OPPORTUNITY_MULTIPLIER } from "./ucl/calibration";

export const PLAYER_BY_ID: Record<string, Player> = Object.fromEntries(
  TEAMS.flatMap((t) => t.players).map((p) => [p.id, p]),
);

export const teamById = (id: string) => TEAMS.find((t) => t.id === id);

/* ---------- deterministic RNG (both devices simulate the same match) ---------- */

export function seedFrom(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Side = "home" | "away";

/** Optional read-only diagnostics: opportunity xG is observed before conversion. */
export interface OpportunityObservation {
  minute: number;
  side: Side;
  bigChance: boolean;
  xg: number;
  conversion: number;
  goal: boolean;
  saved: boolean;
}

export interface SimulationDiagnostics {
  uclOpportunityMultiplier?: number;
  onOpportunity?: (opportunity: OpportunityObservation) => void;
}

export interface VersusOptions {
  /** Friend Mode settles a level match through its persisted interactive shootout. */
  interactiveShootout?: boolean;
}

export interface VersusEvent {
  minute: number;
  kind: EventKind;
  icon: string;
  side: Side | "neutral";
  text: string;
  home: number;
  away: number;
  playerId?: string;
}

export interface VersusResult {
  events: VersusEvent[];
  home: number;
  away: number;
  homeXg: number;
  awayXg: number;
  extraTime: boolean;
  shootout?: { home: number; away: number; winner: Side };
  winner: Side;
  contributions: Record<string, Contribution>;
  homeScorers: ScorerLine[];
  awayScorers: ScorerLine[];
  motm: Player;
}

const GOAL_TEXT = [
  (n: string) => `${n} sweeps it home — clinical.`,
  (n: string) => `${n} finds the bottom corner.`,
  (n: string) => `A darting run and ${n} finishes with ice in his veins.`,
  (n: string) => `${n} rises highest and buries the header.`,
  (n: string) => `Tap-in for ${n} after a scramble in the six-yard box.`,
];

const outfield = (squad: Squad) =>
  (Object.entries(squad) as [SlotId, Player][]).filter(([id]) => id !== "GK");

function weightedPick(
  entries: [SlotId, Player][],
  weight: (id: SlotId, p: Player) => number,
  rnd: () => number,
): Player | null {
  if (!entries.length) return null;
  const ws = entries.map(([id, p]) => Math.max(0.05, weight(id, p)));
  const total = ws.reduce((a, b) => a + b, 0);
  let r = rnd() * total;
  for (let i = 0; i < entries.length; i++) {
    r -= ws[i];
    if (r <= 0) return entries[i][1];
  }
  return entries[entries.length - 1][1];
}

const poisson = (lambda: number, rnd: () => number) => {
  const l = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= rnd();
  } while (p > l);
  return k - 1;
};

/** Head-to-head: no aggregate, no comeback. Team quality sets the goal expectancy. */
export function simulateVersus(
  home: Squad,
  away: Squad,
  seed: number,
  chemOverride?: { home: number; away: number } | null,
  diagnostics?: SimulationDiagnostics,
  options?: VersusOptions,
): VersusResult {
  const rnd = mulberry32(seed);
  const scoreHome = chemOverride ? 120 + 80 * uclStrengthOf(home).value : teamScore(home);
  const scoreAway = chemOverride ? 120 + 80 * uclStrengthOf(away).value : teamScore(away);
  const diff = scoreHome - scoreAway;
  const chanceCreation = chemOverride
    ? (diagnostics?.uclOpportunityMultiplier ?? UCL_OPPORTUNITY_MULTIPLIER)
    : 1;
  const clamp = (v: number) => Math.max(0.25, Math.min(4.6, v));
  const lambdas: Record<Side, number> = {
    home: clamp(0.85 * Math.exp(diff / 55)),
    away: clamp(0.85 * Math.exp(-diff / 55)),
  };
  // Low-quality attacking pressure (shots, blocks, saves, misses): richer play,
  // scaled by rating + chemistry, with a small conversion rate.
  const pressure: Record<Side, number> = {
    home: Math.max(1.5, Math.min(12, 5 * Math.exp(diff / 60))),
    away: Math.max(1.5, Math.min(12, 5 * Math.exp(-diff / 60))),
  };

  const squads: Record<Side, Squad> = { home, away };
  const goals: Record<Side, Record<string, number[]>> = { home: {}, away: {} };
  const contributions: Record<string, Contribution> = {};
  const available: Record<Side, Set<string>> = { home: new Set(), away: new Set() };
  const booked: Record<Side, Set<string>> = { home: new Set(), away: new Set() };
  const allPlayers: Player[] = [];

  (["home", "away"] as Side[]).forEach((s) => {
    (Object.values(squads[s]) as Player[]).forEach((p) => {
      contributions[p.id] = { goals: 0, assists: 0, yellow: 0, red: false, saves: 0 };
      available[s].add(p.id);
      allPlayers.push(p);
    });
  });

  let home_ = 0;
  let away_ = 0;
  const xg: Record<Side, number> = { home: 0, away: 0 };
  const events: VersusEvent[] = [];
  const add = (
    minute: number,
    kind: EventKind,
    icon: string,
    side: Side | "neutral",
    text: string,
    playerId?: string,
  ) => events.push({ minute, kind, icon, side, text, home: home_, away: away_, playerId });

  const other = (s: Side): Side => (s === "home" ? "away" : "home");
  const straightRedAllowed = rnd() < 0.02;
  let redsShown = 0;

  const pickScorer = (s: Side) =>
    weightedPick(
      outfield(squads[s]).filter(([, p]) => available[s].has(p.id)),
      (id, p) => {
        const attack = ["ST", "LW", "RW"].includes(id)
          ? 5
          : ["LCM", "RCM"].includes(id)
            ? 2.2
            : id === "CDM"
              ? 1
              : 0.7;
        return attack * (p.ovr - 60);
      },
      rnd,
    );

  const pickAssist = (s: Side, scorerId: string) =>
    weightedPick(
      outfield(squads[s]).filter(([, p]) => available[s].has(p.id) && p.id !== scorerId),
      (id, p) => {
        const creative = ["LW", "RW"].includes(id)
          ? 4
          : ["LCM", "RCM"].includes(id)
            ? 3.5
            : id === "ST"
              ? 2
              : id === "CDM"
                ? 1.2
                : 1;
        return creative * (p.ovr - 60);
      },
      rnd,
    );

  const pickFouler = (s: Side) =>
    weightedPick(
      outfield(squads[s]).filter(([, p]) => available[s].has(p.id)),
      (id, p) => {
        const base = id === "CDM" ? 4 : ["LCM", "RCM"].includes(id) ? 3 : id.includes("B") ? 3 : 1;
        return base * (booked[s].has(p.id) ? 1.25 : 1) * (1 + (90 - p.ovr) / 90);
      },
      rnd,
    );

  const scoreGoal = (s: Side, m: number, selected?: Player | null) => {
    const p = selected === undefined ? pickScorer(s) : selected;
    if (!p) return;
    if (s === "home") home_++;
    else away_++;
    contributions[p.id].goals++;
    (goals[s][p.name] ??= []).push(m);
    const assist = rnd() < 0.6 ? pickAssist(s, p.id) : null;
    if (assist) contributions[assist.id].assists++;
    const style = rnd();
    if (style < 0.08)
      add(m, "pen-goal", "⚽", s, `${p.name} sends the keeper the wrong way from the spot.`, p.id);
    else if (style < 0.15)
      add(m, "free-kick", "🎯", s, `${p.name} curls a free kick over the wall and in!`, p.id);
    else if (style < 0.24)
      add(m, "long-range", "💥", s, `${p.name} lets fly from 25 yards — unstoppable!`, p.id);
    else
      add(
        m,
        "goal",
        "⚽",
        s,
        GOAL_TEXT[Math.floor(rnd() * GOAL_TEXT.length)](p.name) +
          (assist ? ` Assist: ${assist.name}.` : ""),
        p.id,
      );
  };

  const runPeriod = (from: number, to: number) => {
    const span = to - from;
    const timeline: {
      m: number;
      who: Side | "card-home" | "card-away" | "shot-home" | "shot-away";
    }[] = [];
    const minutes = (n: number) =>
      Array.from({ length: n }, () => from + 1 + Math.floor(rnd() * span));

    (["home", "away"] as Side[]).forEach((s) => {
      const men = 11 - (Object.keys(squads[s]).length - available[s].size);
      const penalty = 1 - (11 - men) * 0.18;
      const traits = chemOverride
        ? opportunityMultiplier(squads[s], squads[other(s)], available[s], available[other(s)])
        : 1;
      minutes(poisson(lambdas[s] * (span / 90) * penalty * traits * chanceCreation, rnd)).forEach(
        (m) => timeline.push({ m, who: s }),
      );
      minutes(poisson(pressure[s] * (span / 90) * penalty * traits * chanceCreation, rnd)).forEach(
        (m) => timeline.push({ m, who: s === "home" ? "shot-home" : "shot-away" }),
      );
      minutes(rnd() < 0.75 ? 1 + Math.floor(rnd() * 2) : 0).forEach((m) =>
        timeline.push({ m, who: s === "home" ? "card-home" : "card-away" }),
      );
    });
    timeline.sort((a, b) => a.m - b.m);

    for (const t of timeline) {
      if (t.who === "home" || t.who === "away") {
        const s = t.who;
        const gk = squads[other(s)].GK;
        if (chemOverride) {
          const keeper = gk && available[other(s)].has(gk.id) ? gk : null;
          const shooter = pickScorer(s);
          const base = keeper ? 0.69 : 0.73;
          xg[s] += base;
          const roll = rnd();
          const conversion = traitConversion(base, shooter, keeper);
          diagnostics?.onOpportunity?.({
            minute: t.m,
            side: s,
            bigChance: true,
            xg: base,
            conversion,
            goal: roll < conversion && Boolean(shooter),
            saved: roll >= conversion && Boolean(keeper),
          });
          if (roll < conversion) scoreGoal(s, t.m, shooter);
          else if (keeper) {
            contributions[keeper.id].saves++;
            add(t.m, "save", "🧤", other(s), `${keeper.name} keeps it out.`, keeper.id);
          } else add(t.m, "post", "🪵", s, "Off the post — inches away.");
          continue;
        }
        // Observe each generated opportunity without consuming any random draws.
        // With an available keeper, rolls below .31 fail; without one, below .27 fail.
        xg[s] += gk && available[other(s)].has(gk.id) ? 0.69 : 0.73;
        const roll = rnd();
        diagnostics?.onOpportunity?.({
          minute: t.m,
          side: s,
          bigChance: true,
          xg: gk && available[other(s)].has(gk.id) ? 0.69 : 0.73,
          conversion: gk && available[other(s)].has(gk.id) ? 0.69 : 0.73,
          goal: roll >= (gk && available[other(s)].has(gk.id) ? 0.31 : 0.27),
          saved:
            Boolean(gk && available[other(s)].has(gk.id)) &&
            (roll < 0.2 || (roll >= 0.27 && roll < 0.31)),
        });
        if (roll < 0.2 && gk && available[other(s)].has(gk.id)) {
          contributions[gk.id].saves++;
          add(t.m, "save", "🧤", other(s), `Incredible save! ${gk.name} claws it away.`, gk.id);
          continue;
        }
        if (roll < 0.27) {
          add(t.m, "post", "🪵", s, `Off the post — inches away.`);
          continue;
        }
        if (roll < 0.31 && gk && available[other(s)].has(gk.id)) {
          contributions[gk.id].saves++;
          add(t.m, "pen-miss", "❌", other(s), `Penalty saved! ${gk.name} guesses right.`, gk.id);
          continue;
        }
        scoreGoal(s, t.m);
      } else if (t.who === "shot-home" || t.who === "shot-away") {
        const s: Side = t.who === "shot-home" ? "home" : "away";
        const gk = squads[other(s)].GK;
        const keeper = gk && available[other(s)].has(gk.id) ? gk : null;
        const conv = keeper ? 0.07 : 0.12;
        xg[s] += conv;
        const shooter = chemOverride ? pickScorer(s) : undefined;
        const roll = rnd();
        const conversion = chemOverride ? traitConversion(conv, shooter ?? null, keeper) : conv;
        diagnostics?.onOpportunity?.({
          minute: t.m,
          side: s,
          bigChance: false,
          xg: conv,
          conversion,
          goal:
            roll < conversion &&
            (chemOverride
              ? Boolean(shooter)
              : outfield(squads[s]).some(([, p]) => available[s].has(p.id))),
          saved: Boolean(keeper) && roll >= conversion && roll < 0.45,
        });
        if (roll < conversion) scoreGoal(s, t.m, shooter);
        else if (keeper && roll < 0.45) {
          contributions[keeper.id].saves++;
          add(t.m, "save", "🧤", other(s), `${keeper.name} gathers a low strike.`, keeper.id);
        } else if (roll < 0.7) add(t.m, "info", "🛡️", s, `Shot blocked on the edge of the box.`);
        else add(t.m, "info", "↗️", s, `Effort drifts wide of the post.`);
      } else {
        const s: Side = t.who === "card-home" ? "home" : "away";
        const p = pickFouler(s);
        if (!p) continue;
        const straightRed = straightRedAllowed && redsShown === 0 && rnd() < 0.3;
        if (straightRed) {
          available[s].delete(p.id);
          contributions[p.id].red = true;
          redsShown++;
          add(
            t.m,
            "red",
            "🟥",
            s,
            `Straight red for ${p.name} — a reckless lunge. Down to ten.`,
            p.id,
          );
        } else if (booked[s].has(p.id) && rnd() < (redsShown === 0 ? 0.05 : 0.01)) {
          available[s].delete(p.id);
          booked[s].delete(p.id);
          contributions[p.id].yellow++;
          contributions[p.id].red = true;
          redsShown++;
          add(t.m, "second-yellow", "🟨🟥", s, `Second yellow for ${p.name} — sent off.`, p.id);
        } else if (booked[s].has(p.id)) {
          add(t.m, "info", "😬", s, `${p.name} escapes a second yellow — a final warning.`, p.id);
        } else {
          booked[s].add(p.id);
          contributions[p.id].yellow++;
          add(
            t.m,
            "yellow",
            "🟨",
            s,
            `${p.name} goes into the book for a cynical challenge.`,
            p.id,
          );
        }
      }
    }
  };

  runPeriod(0, 45);
  add(45, "info", "⏱️", "neutral", "Half time.");
  runPeriod(45, 90);
  add(90, "info", "⏱️", "neutral", "Full time.");

  let extraTime = false;
  let shootout: VersusResult["shootout"];

  if (home_ === away_) {
    extraTime = true;
    add(90, "info", "🕐", "neutral", "All level — we go to extra time.");
    runPeriod(90, 120);
    add(120, "info", "⏱️", "neutral", "End of extra time.");
  }

  if (home_ === away_ && !options?.interactiveShootout) {
    add(120, "info", "🎯", "neutral", "It all comes down to penalties.");
    // Keep the mode's chemistry source through penalties: in UCL mode the
    // override supplies career-connection chemistry, never nationality.
    const conv = (s: Side) =>
      0.7 +
      ((chemOverride ? teamScoreWithChem(squads[s], chemOverride[s]) : teamScore(squads[s])) -
        120) /
        800;
    let h = 0;
    let a = 0;
    for (let i = 0; i < 5; i++) {
      if (rnd() < conv("home")) h++;
      if (rnd() < conv("away")) a++;
    }
    while (h === a) {
      if (rnd() < conv("home")) h++;
      if (rnd() < conv("away")) a++;
    }
    shootout = { home: h, away: a, winner: h > a ? "home" : "away" };
    const hgk = squads.home.GK;
    const agk = squads.away.GK;
    if (hgk) contributions[hgk.id].saves += Math.max(0, 5 - a);
    if (agk) contributions[agk.id].saves += Math.max(0, 5 - h);
  }

  const winner: Side = shootout ? shootout.winner : home_ > away_ ? "home" : "away";

  const score = (c: Contribution, p: Player) =>
    c.goals * 10 + c.assists * 6 + c.saves * 2.5 - c.yellow - (c.red ? 12 : 0) + p.ovr / 20;
  const motm =
    allPlayers.slice().sort((a, b) => {
      const bonusA = Object.values(squads[winner]).some((p) => p?.id === a.id) ? 3 : 0;
      const bonusB = Object.values(squads[winner]).some((p) => p?.id === b.id) ? 3 : 0;
      return score(contributions[b.id], b) + bonusB - (score(contributions[a.id], a) + bonusA);
    })[0] ?? allPlayers[0];

  const toLines = (rec: Record<string, number[]>): ScorerLine[] =>
    Object.entries(rec)
      .map(([name, minutes]) => ({ name, minutes: minutes.slice().sort((a, b) => a - b) }))
      .sort((a, b) => a.minutes[0] - b.minutes[0]);

  return {
    events,
    home: home_,
    away: away_,
    homeXg: xg.home,
    awayXg: xg.away,
    extraTime,
    shootout,
    winner,
    contributions,
    homeScorers: toLines(goals.home),
    awayScorers: toLines(goals.away),
    motm,
  };
}

/** Re-frame a head-to-head result from one player's point of view. */
export function fromPerspective(v: VersusResult, me: Side): MatchResult {
  const mine = <T>(h: T, a: T) => (me === "home" ? h : a);
  const events: MatchEvent[] = v.events.map((e) => ({
    minute: e.minute,
    kind: e.kind,
    icon: e.icon,
    side: e.side === "neutral" ? "neutral" : e.side === me ? "us" : "them",
    text: e.text,
    us: mine(e.home, e.away),
    them: mine(e.away, e.home),
    playerId: e.playerId,
  }));
  return {
    events,
    us: mine(v.home, v.away),
    them: mine(v.away, v.home),
    usXg: mine(v.homeXg, v.awayXg),
    themXg: mine(v.awayXg, v.homeXg),
    extraTime: v.extraTime,
    shootout: v.shootout
      ? {
          us: mine(v.shootout.home, v.shootout.away),
          them: mine(v.shootout.away, v.shootout.home),
          won: v.shootout.winner === me,
        }
      : undefined,
    won: v.winner === me,
    motm: v.motm,
    contributions: v.contributions,
    ourScorers: mine(v.homeScorers, v.awayScorers),
    oppScorers: mine(v.awayScorers, v.homeScorers),
  };
}

export function versusCopy(res: MatchResult) {
  const margin = res.us - res.them;
  if (res.won && res.shootout)
    return { title: "Nerves Of Steel", sub: "Settled from twelve yards." };
  if (res.won && res.extraTime)
    return { title: "Won In Extra Time", sub: "Deep into the night, your XI found a way." };
  if (res.won && margin >= 4)
    return { title: "Total Domination", sub: "Ruthless from the first whistle." };
  if (res.won && margin >= 2) return { title: "Statement Victory", sub: "Never in doubt." };
  if (res.won)
    return { title: "Bragging Rights", sub: "The narrowest of margins — and they're yours." };
  if (res.shootout) return { title: "Agony From The Spot", sub: "One kick from glory." };
  if (res.extraTime) return { title: "Beaten In Extra Time", sub: "So close, for so long." };
  if (margin >= -1) return { title: "Cruel Ending", sub: "One moment decided it." };
  if (margin >= -3) return { title: "Outplayed", sub: "Their XI had the answers." };
  return { title: "Humbled", sub: "A night to forget. Demand a rematch." };
}
