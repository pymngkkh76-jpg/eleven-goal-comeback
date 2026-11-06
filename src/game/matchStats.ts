import type { MatchEvent, MatchResult } from "./engine";
import { COMMENTARY_LIBRARY, type CommentaryEntry } from "./commentaryLibrary";

/** Presentation-only reading of the authoritative simulated events. Never re-simulates. */
export type TeamSide = "us" | "them";
export interface TeamStats {
  goals: number;
  shots: number;
  xg: number;
  saves: number;
  yellow: number;
  red: number;
}

const GOAL_KINDS = new Set(["goal", "pen-goal", "free-kick", "long-range"]);
const flip = (s: TeamSide): TeamSide => (s === "us" ? "them" : "us");
const isBlock = (e: MatchEvent) => e.kind === "info" && e.icon === "🛡️";
const isWide = (e: MatchEvent) => e.kind === "info" && e.icon === "↗️";

/** Side that took the shot for a shot-type event, or null when the event isn't a shot. */
export function shooterSide(e: MatchEvent): TeamSide | null {
  if (e.side === "neutral") return null;
  if (GOAL_KINDS.has(e.kind) || e.kind === "post" || isBlock(e) || isWide(e)) return e.side;
  // Save events are attributed to the goalkeeper's side.
  if (e.kind === "save" || e.kind === "pen-miss") return flip(e.side);
  return null;
}

export function matchStats(res: MatchResult): Record<TeamSide, TeamStats> {
  const blank = (): TeamStats => ({ goals: 0, shots: 0, xg: 0, saves: 0, yellow: 0, red: 0 });
  const out = { us: blank(), them: blank() };
  out.us.goals = res.us;
  out.them.goals = res.them;
  out.us.xg = res.usXg ?? 0;
  out.them.xg = res.themXg ?? 0;
  for (const e of res.events) {
    const shot = shooterSide(e);
    if (shot) out[shot].shots++;
    if (e.side === "neutral") continue;
    if (e.kind === "save" || e.kind === "pen-miss") out[e.side].saves++;
    if (e.kind === "yellow") out[e.side].yellow++;
    if (e.kind === "second-yellow") {
      out[e.side].yellow++;
      out[e.side].red++;
    }
    if (e.kind === "red") out[e.side].red++;
  }
  return out;
}

export type TimelineTone = "goal" | "save" | "red" | "chance" | "phase" | "penalty";
export interface TimelineItem {
  minute: number;
  icon: string;
  text: string;
  tone: TimelineTone;
  side: MatchEvent["side"];
}

/** Highlights only: goals, saves, woodwork, penalties, dismissals and phase markers. */
export function timelineItems(res: MatchResult): TimelineItem[] {
  const items: TimelineItem[] = [];
  for (const e of res.events) {
    const base = { minute: e.minute, icon: e.icon, side: e.side, text: e.text };
    if (GOAL_KINDS.has(e.kind))
      items.push({
        ...base,
        tone: e.kind === "pen-goal" ? "penalty" : "goal",
        text: `GOAL! ${e.text} (${e.us}–${e.them})`,
      });
    else if (e.kind === "save") items.push({ ...base, tone: "save" });
    else if (e.kind === "pen-miss") items.push({ ...base, tone: "penalty" });
    else if (e.kind === "post") items.push({ ...base, tone: "chance" });
    else if (e.kind === "red")
      items.push({ ...base, tone: "red", text: `${e.text} (Straight red)` });
    else if (e.kind === "second-yellow")
      items.push({ ...base, tone: "red", text: `${e.text} (Second yellow)` });
    else if (e.kind === "info" && e.icon === "⏱️")
      items.push({ ...base, tone: "phase", text: `${e.text} ${e.us}–${e.them}` });
    else if (e.kind === "info" && (e.icon === "🕐" || e.icon === "🎯"))
      items.push({ ...base, tone: "phase" });
  }
  if (res.shootout)
    items.push({
      minute: 120,
      icon: "🎯",
      side: "neutral",
      tone: "phase",
      text: `Penalties ${res.shootout.us}–${res.shootout.them}${res.shootout.won ? " — you win the shootout." : " — lost on penalties."}`,
    });
  return items;
}

interface Rule {
  id: string;
  priority: number;
  line: string;
  when: (c: Ctx) => boolean;
}
interface Ctx {
  r: MatchResult;
  s: Record<TeamSide, TeamStats>;
  margin: number;
  usRating: number;
  themRating: number;
  messiInSquad: boolean;
  lateWinner: boolean;
  blewTwoGoalLead: boolean;
  cameBackFromTwo: boolean;
}

/** Fictional commentator lines; triggers use only recorded data. Ordered by priority. */
const RULES: Rule[] = [
  {
    id: "late",
    priority: 95,
    line: "A last-minute winner! That's not football, that's emotional damage.",
    when: (c) => c.lateWinner,
  },
  {
    id: "zidane",
    priority: 92,
    line: "Zidane must be performing black magic. This team had no business making that comeback.",
    when: (c) => c.r.won && c.cameBackFromTwo,
  },
  {
    id: "bag",
    priority: 90,
    line: "The opposition had the points in the bag. Unfortunately, they forgot to close the bag.",
    when: (c) => c.cameBackFromTwo, // cameBackFromTwo already implies a win
  },
  {
    id: "fergie",
    priority: 88,
    line: "He won with this team? Sir Alex Ferguson would be proud!",
    when: (c) => c.r.won && c.usRating < c.themRating,
  },
  {
    id: "david",
    priority: 86,
    line: "David has beaten Goliath. And Goliath is going to have a very awkward team meeting.",
    when: (c) => c.r.won && c.themRating - c.usRating >= 2,
  },
  {
    id: "messi",
    priority: 85,
    line: "A heavy defeat with Messi in the team. That scoreline is giving us some serious 8-2 flashbacks.",
    when: (c) => c.messiInSquad && c.margin <= -3,
  },
  {
    id: "squander",
    priority: 84,
    line: "They were dead and buried. Someone forgot to tell them.",
    when: (c) => !c.r.won && c.blewTwoGoalLead,
  },
  {
    id: "statsvs",
    priority: 80,
    line: "The stats say one thing. The scoreboard says something rather inconvenient.",
    when: (c) => !c.r.won && c.s.us.xg - c.s.them.xg >= 1,
  },
  {
    id: "paper",
    priority: 78,
    line: "They were outclassed on paper. Thankfully, football isn't played on paper.",
    when: (c) => c.r.won && c.s.them.xg - c.s.us.xg >= 1,
  },
  {
    id: "mourinho2",
    priority: 74,
    line: "Mourinho says, 'Respect.'",
    when: (c) => c.r.won && c.r.us === 2 && c.r.them === 0,
  },
  {
    id: "draw00",
    priority: 73,
    line: "A 0-0 draw. Both managers will claim tactical brilliance. The spectators deserve compensation.",
    when: (c) => c.r.us === 0 && c.r.them === 0,
  },
  {
    id: "simeone0",
    priority: 70,
    line: "Zero goals scored. Diego Simeone would be proud.",
    when: (c) => c.r.us === 0 && c.r.them > 0 && c.margin >= -1,
  },
  {
    id: "keeper",
    priority: 68,
    line: "The keeper was beaten. The striker somehow wasn't.",
    when: (c) => c.r.us === 0 && c.s.us.xg >= 1.5,
  },
  {
    id: "dominant",
    priority: 66,
    line: "The opposition will be seeing that scoreboard in their sleep.",
    when: (c) => c.margin >= 4,
  },
  {
    id: "watermelon",
    priority: 64,
    line: "All the watermelons in the world are waiting for Simeone after a defeat like that.",
    when: (c) => c.margin <= -2 && c.margin > -4,
  },
  {
    id: "crime",
    priority: 63,
    line: "That wasn't a tactical masterclass. That was a tactical crime scene.",
    when: (c) => c.margin <= -4,
  },
  {
    id: "turnstiles",
    priority: 62,
    line: "The defence was wide open. Even the turnstiles were better organised.",
    when: (c) => c.r.them >= 4,
  },
  {
    id: "three",
    priority: 60,
    line: "Three goals conceded. Somewhere, a defensive coach just resigned.",
    when: (c) => c.r.them === 3,
  },
  {
    id: "admire",
    priority: 55,
    line: "Their keeper had a night to remember — save after save.",
    when: (c) => c.s.them.saves >= 4,
  },
];

export interface CommentaryInput {
  usRating: number;
  themRating: number;
  /** Deprecated/ignored: Messi presence is derived from usPlayers only. */
  messiOnUs?: boolean;
  /** Authoritative match XI for the current user's side (from room picks). */
  usPlayers?: { id: string; name: string }[];
  /** Shared by host and joiner: room id + generation. */
  seed?: string;
  generation?: number;
}

const hash = (t: string) => {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return h >>> 0;
};
const isRonaldo = (n: string) => n.includes("Cristiano Ronaldo");

/** Exact-scoreline quote, rotated by generation so successive rematches don't repeat. */
export function scorelineQuote(
  us: number,
  them: number,
  seed: string,
  generation: number,
  avoidGroup: string | null,
): CommentaryEntry | null {
  const score = `${us}-${them}`;
  const pool = COMMENTARY_LIBRARY.filter(
    (e) => e.enabled && e.trigger_type === "scoreline" && e.scoreline === score,
  );
  if (!pool.length) return null;
  const h = hash(`${seed}|${score}`);
  // High-priority line (1-0 Xavi/Mou) gets every 3rd rematch, others rotate in between.
  const special = pool.find((e) => e.priority >= 70);
  const rest = special ? pool.filter((e) => e !== special) : pool;
  if (special && (h + generation) % 3 === 0 && special.cooldown_group !== avoidGroup)
    return special;
  // Advance only on generations that used the rest pool: full cycle before any repeat.
  let step = generation;
  if (special) for (let j = 0; j < generation; j++) if ((h + j) % 3 === 0) step--;
  for (let k = 0; k < rest.length; k++) {
    const e = rest[(h + step + k) % rest.length];
    if (e.cooldown_group !== avoidGroup) return e;
  }
  return special && special.cooldown_group !== avoidGroup ? special : null;
}

/** Deterministic: pure function of authoritative result + shared seed. Max 2 lines, distinct angles. */
export function commentary(r: MatchResult, inp: CommentaryInput): string[] {
  const s = matchStats(r);
  const goals = r.events.filter((e) => GOAL_KINDS.has(e.kind));
  let maxDiff = 0;
  let minDiff = 0;
  for (const g of goals) {
    maxDiff = Math.max(maxDiff, g.us - g.them);
    minDiff = Math.min(minDiff, g.us - g.them);
  }
  const last = goals[goals.length - 1];
  const margin = r.us - r.them;
  const ctx: Ctx = {
    r,
    s,
    margin,
    usRating: inp.usRating,
    themRating: inp.themRating,
    lateWinner: Boolean(
      r.won &&
      !r.shootout &&
      last &&
      last.side === "us" &&
      last.minute >= 88 &&
      last.us - last.them === 1,
    ),
    messiInSquad: (inp.usPlayers ?? []).some((p) => p.name.includes("Lionel Messi")),
    // Only from recorded goal events' running score — never inferred from final score.
    blewTwoGoalLead: maxDiff >= 2 && !r.won,
    cameBackFromTwo: minDiff <= -2 && r.won,
  };
  const players = inp.usPlayers ?? [];
  const ronaldoIds = new Set(players.filter((p) => isRonaldo(p.name)).map((p) => p.id));
  const flags = {
    none: true,
    ronaldo_in_squad_us: ronaldoIds.size > 0,
    ronaldo_scored_us: goals.some(
      (g) => g.side === "us" && g.playerId !== undefined && ronaldoIds.has(g.playerId),
    ),
    messi_in_squad_us: ctx.messiInSquad,
    defensive_collapse: margin <= -3, // explicit fallback: lost by 3+
  };
  const resultOk = (c: CommentaryEntry["result_condition"]) =>
    c === "any" || (c === "big_win" ? margin >= 3 : c === "big_loss" ? margin <= -3 : true);
  const specials: { line: string; priority: number; group: string }[] = [
    ...COMMENTARY_LIBRARY.filter(
      (e) =>
        e.enabled &&
        e.trigger_type === "special" &&
        resultOk(e.result_condition) &&
        e.required_events.every((k) => flags[k]),
    ).map((e) => ({ line: e.quote, priority: e.priority, group: e.cooldown_group })),
    ...RULES.filter((rule) => rule.when(ctx)).map((rule) => ({
      line: rule.line,
      priority: rule.priority,
      group: rule.id === "messi" ? "messi" : rule.id,
    })),
  ].sort((a, b) => b.priority - a.priority);
  const top = specials[0];
  const sl = scorelineQuote(r.us, r.them, inp.seed ?? "", inp.generation ?? 0, top?.group ?? null);
  // One special (no stacked jokes about the same event) + one scoreline angle.
  return [top?.line, sl?.quote].filter((l): l is string => Boolean(l) && l !== undefined);
}
