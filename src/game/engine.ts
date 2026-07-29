import { TEAMS, type Player, type Pos, type Team, type Tier } from "./data";

export type SlotId = "GK" | "LB" | "CB1" | "CB2" | "RB" | "CM1" | "CM2" | "CM3" | "LW" | "ST" | "RW";

export const SLOTS: { id: SlotId; label: string; accepts: Pos[]; x: number; y: number }[] = [
  { id: "GK", label: "GK", accepts: ["GK"], x: 50, y: 92 },
  { id: "LB", label: "LB", accepts: ["LB"], x: 14, y: 72 },
  { id: "CB1", label: "CB", accepts: ["CB"], x: 38, y: 76 },
  { id: "CB2", label: "CB", accepts: ["CB"], x: 62, y: 76 },
  { id: "RB", label: "RB", accepts: ["RB"], x: 86, y: 72 },
  { id: "CM1", label: "CM", accepts: ["CDM", "CM", "CAM"], x: 26, y: 50 },
  { id: "CM2", label: "CM", accepts: ["CDM", "CM", "CAM"], x: 50, y: 55 },
  { id: "CM3", label: "CM", accepts: ["CDM", "CM", "CAM"], x: 74, y: 50 },
  { id: "LW", label: "LW", accepts: ["LW", "LM", "ST", "CF"], x: 18, y: 25 },
  { id: "ST", label: "ST", accepts: ["ST", "CF"], x: 50, y: 16 },
  { id: "RW", label: "RW", accepts: ["RW", "RM", "ST", "CF"], x: 82, y: 25 },
];

export type Squad = Partial<Record<SlotId, Player>>;

export const slotsForPlayer = (p: Player, squad: Squad): SlotId[] =>
  SLOTS.filter((s) => !squad[s.id] && s.accepts.some((a) => p.positions.includes(a))).map((s) => s.id);

const rnd = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);

function pick(pool: Team[], n: number, used: Set<string>) {
  const out: Team[] = [];
  for (const t of shuffle(pool)) {
    if (out.length === n) break;
    if (used.has(t.id)) continue;
    used.add(t.id);
    out.push(t);
  }
  return out;
}

export function generateDraft(): Team[] {
  const byTier = (t: Tier) => TEAMS.filter((x) => x.tier === t);
  const r = Math.random();
  let counts: { leg: number; exc: number; vg: number };
  if (r < 0.05) counts = { leg: 4, exc: 4, vg: 1 };
  else if (r < 0.15) counts = { leg: 4, exc: 3, vg: 2 };
  else if (r < 0.3) counts = { leg: 3, exc: 4, vg: 2 };
  else counts = { leg: 3, exc: 3, vg: 3 };

  const used = new Set<string>();
  const teams = [
    ...pick(byTier("legendary"), counts.leg, used),
    ...pick(byTier("exceptional"), counts.exc, used),
    ...pick(byTier("verygood"), counts.vg, used),
  ];
  for (let i = 0; i < 2; i++) {
    const tier: Tier = Math.random() < 0.8 ? "okay" : "average";
    const got = pick(byTier(tier), 1, used);
    teams.push(...(got.length ? got : pick(byTier(tier === "okay" ? "average" : "okay"), 1, used)));
  }
  return shuffle(teams);
}

/* ---------- ratings ---------- */

export function teamRating(squad: Squad) {
  const ps = Object.values(squad) as Player[];
  if (!ps.length) return 0;
  return Math.round(ps.reduce((a, p) => a + p.ovr, 0) / ps.length);
}

export function chemistry(squad: Squad) {
  const ps = Object.values(squad) as Player[];
  const counts: Record<string, number> = {};
  ps.forEach((p) => (counts[p.nation] = (counts[p.nation] ?? 0) + 1));
  // points grow with group size: 2 -> 1, 3 -> 3, 4 -> 6 ...
  let pts = 0;
  Object.values(counts).forEach((c) => (pts += (c * (c - 1)) / 2));
  return Math.max(0, Math.min(100, Math.round((pts / 15) * 100)));
}

export function balance(squad: Squad) {
  const avg = (ids: SlotId[]) => {
    const ps = ids.map((i) => squad[i]).filter(Boolean) as Player[];
    return ps.length ? ps.reduce((a, p) => a + p.ovr, 0) / ps.length : 0;
  };
  const attack = avg(["LW", "ST", "RW"]);
  const midfield = avg(["CM1", "CM2", "CM3"]);
  const defence = avg(["GK", "LB", "CB1", "CB2", "RB"]);
  const parts = [attack, midfield, defence];
  const mean = parts.reduce((a, b) => a + b, 0) / 3;
  const spread = Math.max(...parts) - Math.min(...parts);
  const naturalBonus =
    (Object.entries(squad) as [SlotId, Player][]).filter(([id, p]) => {
      const slot = SLOTS.find((s) => s.id === id)!;
      return p.positions.some((pos) => slot.accepts[0] === pos || slot.accepts.indexOf(pos) === 0);
    }).length / 11;
  const score = Math.max(0, Math.min(100, (mean - 70) * 3.2 - spread * 2.5 + naturalBonus * 8));
  return { attack, midfield, defence, score };
}

export interface Strength {
  rating: number;
  chem: number;
  bal: ReturnType<typeof balance>;
  value: number; // 0..1
}

export function strengthOf(squad: Squad): Strength {
  const rating = teamRating(squad);
  const chem = chemistry(squad);
  const bal = balance(squad);
  const ratingScore = Math.max(0, Math.min(100, (rating - 70) * 5));
  const value =
    (ratingScore * 0.4 + bal.score * 0.3 + chem * 0.2 + 50 * 0.1) / 100; // momentum handled live
  return { rating, chem, bal, value: Math.max(0, Math.min(1, value)) };
}

/* ---------- match simulation ---------- */

export type EventKind =
  | "goal" | "pen-goal" | "pen-miss" | "yellow" | "red" | "second-yellow"
  | "save" | "own-goal" | "free-kick" | "long-range" | "post" | "info";

export interface MatchEvent {
  minute: number;
  kind: EventKind;
  icon: string;
  side: "us" | "them" | "neutral";
  text: string;
  us: number;
  them: number;
}

export interface MatchResult {
  events: MatchEvent[];
  us: number;
  them: number;
  extraTime: boolean;
  shootout?: { us: number; them: number; won: boolean };
  won: boolean;
  motm: Player;
  oppScorers: string[];
}

const OPPONENTS = [
  "Ronaldinho", "Zinedine Zidane", "Andriy Shevchenko", "Ruud van Nistelrooy", "Alessandro Del Piero",
  "Raúl", "Rivaldo", "Michael Owen", "Luís Figo", "Pavel Nedvěd", "Hernán Crespo", "Fernando Morientes",
  "Clarence Seedorf", "Roberto Baggio", "David Trezeguet", "Samuel Eto'o", "Thierry Henry",
  "Wayne Rooney", "Sergio Agüero", "Robin van Persie", "Zlatan Ibrahimović", "Antoine Griezmann",
  "Luis Suárez", "Neymar", "Edinson Cavani", "Robert Lewandowski", "Kylian Mbappé", "Vinícius Júnior",
];

const poisson = (lambda: number) => {
  let l = Math.exp(-lambda), k = 0, p = 1;
  do { k++; p *= Math.random(); } while (p > l);
  return k - 1;
};

const pickScorer = (squad: Squad, weightAttack = true) => {
  const entries = Object.entries(squad) as [SlotId, Player][];
  const weights = entries.map(([id, p]) => {
    const attack = ["ST", "LW", "RW"].includes(id) ? 5 : ["CM1", "CM2", "CM3"].includes(id) ? 2.2 : 0.7;
    return (weightAttack ? attack : 1) * (p.ovr - 60);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < entries.length; i++) {
    r -= weights[i];
    if (r <= 0) return entries[i][1];
  }
  return entries[0][1];
};

const GOAL_TEXT = [
  (n: string) => `${n} sweeps it home — the stadium erupts!`,
  (n: string) => `${n} finds the bottom corner. Belief is spreading.`,
  (n: string) => `A darting run and ${n} finishes with ice in his veins.`,
  (n: string) => `${n} rises highest and buries the header.`,
  (n: string) => `Tap-in for ${n} after a scramble in the six-yard box.`,
];

export function simulateMatch(squad: Squad): MatchResult {
  const s = strengthOf(squad).value;
  const events: MatchEvent[] = [];
  let us = 0, them = 0;
  let momentum = 0;
  const oppScorers: string[] = [];
  const scorers: Record<string, number> = {};

  const add = (minute: number, kind: EventKind, icon: string, side: MatchEvent["side"], text: string) => {
    events.push({ minute, kind, icon, side, text, us, them });
  };

  const runPeriod = (from: number, to: number) => {
    const span = to - from;
    const usLambda = (0.75 + 1.5 * s) * (span / 90) * (1 + momentum * 0.15);
    const themLambda = (1.4 - 0.5 * s) * (span / 90) * (1 - momentum * 0.1);
    const minutes = (n: number) =>
      Array.from({ length: n }, () => from + 1 + Math.floor(Math.random() * span)).sort((a, b) => a - b);

    const timeline: { m: number; who: "us" | "them" | "card" }[] = [];
    minutes(poisson(usLambda)).forEach((m) => timeline.push({ m, who: "us" }));
    minutes(poisson(themLambda)).forEach((m) => timeline.push({ m, who: "them" }));
    minutes(Math.random() < 0.75 ? 1 + Math.floor(Math.random() * 2) : 0).forEach((m) =>
      timeline.push({ m, who: "card" }),
    );
    timeline.sort((a, b) => a.m - b.m);

    for (const t of timeline) {
      if (t.who === "us") {
        const p = pickScorer(squad);
        scorers[p.id] = (scorers[p.id] ?? 0) + 1;
        const roll = Math.random();
        us++;
        if (roll < 0.08) add(t.m, "pen-goal", "⚽", "us", `${p.name} sends the keeper the wrong way from the spot.`);
        else if (roll < 0.16) add(t.m, "free-kick", "🎯", "us", `${p.name} curls a free kick over the wall and in!`);
        else if (roll < 0.26) add(t.m, "long-range", "💥", "us", `${p.name} lets fly from 25 yards — unstoppable!`);
        else if (roll < 0.31) add(t.m, "own-goal", "🥅", "us", `Disaster for the visitors — a defender turns it into his own net.`);
        else add(t.m, "goal", "⚽", "us", GOAL_TEXT[Math.floor(Math.random() * GOAL_TEXT.length)](p.name));
        momentum = Math.min(2, momentum + 1);
      } else if (t.who === "them") {
        const roll = Math.random();
        if (roll < 0.18) { add(t.m, "save", "🧤", "them", `Brilliant save! The keeper keeps the dream alive.`); continue; }
        if (roll < 0.26) { add(t.m, "post", "🪵", "them", `Off the post — inches from a killer away goal.`); continue; }
        if (roll < 0.33) { add(t.m, "pen-miss", "❌", "them", `Penalty missed! Dragged wide by the visitors.`); momentum = Math.min(2, momentum + 1); continue; }
        const name = rnd(OPPONENTS.filter((n) => !oppScorers.includes(n)) || OPPONENTS);
        oppScorers.push(name);
        them++;
        add(t.m, "goal", "⚽", "them", `${name} silences the crowd with a clinical finish.`);
        momentum = Math.max(-2, momentum - 1);
      } else {
        const roll = Math.random();
        if (roll < 0.7) {
          const p = pickScorer(squad, false);
          add(t.m, "yellow", "🟨", "us", `${p.name} goes into the book for a cynical challenge.`);
        } else if (roll < 0.85) {
          add(t.m, "second-yellow", "🟥", "them", `Second yellow — the visitors are down to ten men!`);
          momentum = Math.min(2, momentum + 1);
        } else {
          const p = pickScorer(squad, false);
          add(t.m, "red", "🟥", "us", `Straight red for ${p.name}. Ten men chasing a miracle.`);
          momentum = Math.max(-2, momentum - 1);
        }
      }
    }
  };

  runPeriod(0, 45);
  add(45, "info", "⏱️", "neutral", "Half time.");
  runPeriod(45, 90);
  add(90, "info", "⏱️", "neutral", "Full time in the second leg.");

  let extraTime = false;
  let shootout: MatchResult["shootout"];
  const agg = () => us - them;

  if (agg() === 5) {
    extraTime = true;
    add(90, "info", "🕐", "neutral", "Aggregate level — we go to extra time.");
    runPeriod(90, 120);
    add(120, "info", "⏱️", "neutral", "End of extra time.");
  }

  if (agg() === 5) {
    add(120, "info", "🎯", "neutral", "It all comes down to penalties.");
    let u = 0, t = 0;
    const conv = 0.68 + s * 0.18;
    for (let i = 0; i < 5; i++) {
      if (Math.random() < conv) u++;
      if (Math.random() < 0.75) t++;
    }
    while (u === t) { if (Math.random() < conv) u++; if (Math.random() < 0.75) t++; }
    shootout = { us: u, them: t, won: u > t };
  }

  const won = agg() > 5 || (shootout ? shootout.won : false);
  const motmId = Object.entries(scorers).sort((a, b) => b[1] - a[1])[0]?.[0];
  const all = Object.values(squad) as Player[];
  const motm = all.find((p) => p.id === motmId) ?? all.slice().sort((a, b) => b.ovr - a.ovr)[0];

  return { events, us, them, extraTime, shootout, won, motm, oppScorers };
}

/* ---------- end screen copy ---------- */

export function outcomeCopy(res: MatchResult) {
  const agg = res.us - res.them;
  if (res.won && res.shootout) return { title: "Nerves Of Steel", sub: "Twelve yards from oblivion. They held their nerve." };
  if (res.won && res.extraTime) return { title: "Miracle Under The Lights", sub: "Extra time. Extra legend. Football will not forget this." };
  if (res.won) return { title: rnd(["Football Immortality", "Against All Odds", "Comeback Complete"]), sub: "Five goals down. Eleven names carved into history." };
  if (res.shootout) return { title: "Agony From The Spot", sub: "They came all this way to fall at the final kick." };
  if (agg === 5) return { title: "So Near", sub: "Level on aggregate, and still it slipped away." };
  if (agg >= 3) return { title: "Heartbreak", sub: "A glorious night that ended one push short." };
  if (agg >= 1) return { title: "Cruel Ending", sub: "Pride restored. The tie was always out of reach." };
  if (agg >= -1) return { title: "Reality Check", sub: "The deficit was too heavy to carry." };
  if (agg >= -3) return { title: "Outclassed", sub: "The visitors never looked like letting it slip." };
  return { title: "Total Humiliation", sub: "A night the supporters will try very hard to forget." };
}

export const TAGLINES = [
  "Five goals behind. Eleven decisions to rewrite history.",
  "Every legend began with an impossible night.",
  "Some comebacks are remembered forever. Others never happen.",
  "History remembers winners. Football remembers miracles.",
  "One team. One night. One impossible mission.",
  "Great teams win. Legendary teams overturn 5-0.",
  "Can your XI achieve what football says is impossible?",
  "The trophy is gone… unless your XI says otherwise.",
];