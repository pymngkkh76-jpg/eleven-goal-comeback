/**
 * Interactive normal-play penalties for head-to-head matches. The simulator
 * still decides WHEN a penalty happens (its existing event rates); the two
 * managers decide the outcome. This module re-reads the simulated events with
 * the locked outcomes applied, without re-running or reseeding the simulator.
 */
import type { Player } from "./data";
import type { Contribution, ScorerLine, Squad } from "./engine";
import type { Side, VersusEvent, VersusResult } from "./versus";

export interface PenaltyOutcome {
  takerId: string;
  goal: boolean;
}

export const isPenaltyEvent = (e: VersusEvent) => e.kind === "pen-goal" || e.kind === "pen-miss";
const GOAL_KINDS = new Set(["goal", "pen-goal", "free-kick", "long-range"]);
const flip = (s: Side): Side => (s === "home" ? "away" : "home");

/** The side taking the kick: a simulated goal is the attacker's, a simulated save the keeper's. */
export function attackSideOf(e: VersusEvent): Side {
  const s = e.side === "neutral" ? "home" : e.side;
  return e.kind === "pen-goal" ? s : flip(s);
}

export interface PenaltyPlan {
  result: VersusResult;
  /** Original event indices of penalties that are part of this match, in order. */
  penalties: number[];
  /** First penalty still awaiting both managers, or null when every one is settled. */
  nextPending: number | null;
}

export function applyPenaltyOutcomes(
  sim: VersusResult,
  squads: Record<Side, Squad>,
  outcomes: Record<number, PenaltyOutcome>,
  shootout?: { home: number; away: number; winner: Side } | null,
): PenaltyPlan {
  const byId: Record<string, Player> = {};
  for (const s of ["home", "away"] as Side[])
    for (const p of Object.values(squads[s])) if (p) byId[p.id] = p;
  const sideOf = (id: string): Side | null =>
    Object.values(squads.home).some((p) => p?.id === id)
      ? "home"
      : Object.values(squads.away).some((p) => p?.id === id)
        ? "away"
        : null;

  // 1) Rewrite each settled penalty in place.
  let events: VersusEvent[] = sim.events.map((e, i) => {
    const o = outcomes[i];
    if (!isPenaltyEvent(e) || !o) return { ...e };
    const att = attackSideOf(e);
    const taker = byId[o.takerId];
    const keeper = squads[flip(att)].GK;
    const name = taker?.name ?? "The taker";
    if (o.goal)
      return { ...e, kind: "pen-goal", icon: "⚽", side: att, playerId: o.takerId, text: `${name} sends the keeper the wrong way from the spot.` };
    return keeper
      ? { ...e, kind: "pen-miss", icon: "🧤", side: flip(att), playerId: keeper.id, text: `Penalty saved! ${keeper.name} denies ${name}.` }
      : { ...e, kind: "pen-miss", icon: "❌", side: flip(att), playerId: undefined, text: `${name}'s penalty is kept out.` };
  });

  // 2) Recompute running scores.
  const rescore = (list: VersusEvent[]) => {
    let h = 0;
    let a = 0;
    return list.map((e) => {
      if (GOAL_KINDS.has(e.kind) && e.side !== "neutral") {
        if (e.side === "home") h++;
        else a++;
      }
      return { ...e, home: h, away: a };
    });
  };
  events = rescore(events);

  // 3) Extra time only follows a level 90 minutes, judged on the settled score.
  const ft = events.findIndex((e) => e.kind === "info" && e.text === "Full time.");
  const atFt = events[ft];
  const levelAtFt = atFt ? atFt.home === atFt.away : false;
  let extraTime = sim.extraTime;
  if (ft >= 0 && sim.extraTime && !levelAtFt) {
    events = events.slice(0, ft + 1);
    extraTime = false;
  }
  events = events.filter((e) => !(e.kind === "info" && e.text === "It all comes down to penalties."));
  const last = events[events.length - 1];
  const home = last?.home ?? 0;
  const away = last?.away ?? 0;
  if (home === away && last) events.push({ ...last, kind: "info", icon: "🎯", side: "neutral", text: "It all comes down to penalties.", playerId: undefined });

  const penalties = sim.events.flatMap((e, i) => (isPenaltyEvent(e) && i < events.length && events[i]?.minute === e.minute && isPenaltyEvent(events[i]!) ? [i] : []));
  const nextPending = penalties.find((i) => !outcomes[i]) ?? null;

  // 4) Contributions and scorers from the settled events (assists stay as simulated).
  const contributions: Record<string, Contribution> = {};
  for (const [id, c] of Object.entries(sim.contributions)) contributions[id] = { ...c, goals: 0, saves: 0, yellow: 0, red: false };
  const goals: Record<Side, Record<string, number[]>> = { home: {}, away: {} };
  for (const e of events) {
    const c = e.playerId ? contributions[e.playerId] : undefined;
    if (GOAL_KINDS.has(e.kind) && e.side !== "neutral") {
      if (c) c.goals++;
      const p = e.playerId ? byId[e.playerId] : undefined;
      if (p) (goals[sideOf(p.id) ?? e.side][p.name] ??= []).push(e.minute);
    } else if (c && (e.kind === "save" || e.kind === "pen-miss")) c.saves++;
    else if (c && e.kind === "yellow") c.yellow++;
    else if (c && e.kind === "second-yellow") {
      c.yellow++;
      c.red = true;
    } else if (c && e.kind === "red") c.red = true;
  }
  const toLines = (rec: Record<string, number[]>): ScorerLine[] =>
    Object.entries(rec)
      .map(([name, minutes]) => ({ name, minutes: minutes.slice().sort((x, y) => x - y) }))
      .sort((x, y) => (x.minutes[0] ?? 0) - (y.minutes[0] ?? 0));

  const level = home === away;
  const winner: Side = level ? (shootout?.winner ?? "home") : home > away ? "home" : "away";
  const score = (c: Contribution, p: Player) =>
    c.goals * 10 + c.assists * 6 + c.saves * 2.5 - c.yellow - (c.red ? 12 : 0) + p.ovr / 20;
  const inWinner = (p: Player) => (Object.values(squads[winner]).some((x) => x?.id === p.id) ? 3 : 0);
  const all = Object.values(byId);
  const motm =
    all.slice().sort((x, y) => {
      const cx = contributions[x.id];
      const cy = contributions[y.id];
      return (cy ? score(cy, y) : 0) + inWinner(y) - ((cx ? score(cx, x) : 0) + inWinner(x));
    })[0] ?? sim.motm;

  const result: VersusResult = {
    ...sim,
    events,
    home,
    away,
    extraTime,
    winner,
    contributions,
    homeScorers: toLines(goals.home),
    awayScorers: toLines(goals.away),
    motm,
  };
  if (level && shootout) result.shootout = shootout;
  else delete result.shootout;
  return { result, penalties, nextPending };
}
