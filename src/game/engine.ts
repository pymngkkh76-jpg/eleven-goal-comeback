import { TEAMS, type Player, type Pos, type Team, type Tier } from "./data";

export type SlotId =
  | "GK"
  | "LB"
  | "LCB"
  | "RCB"
  | "RB"
  | "LCM"
  | "CDM"
  | "RCM"
  | "LW"
  | "ST"
  | "RW";

/** Permanent 4-3-3 Holding. */
export const SLOTS: { id: SlotId; label: string; accepts: Pos[]; x: number; y: number }[] = [
  { id: "GK", label: "GK", accepts: ["GK"], x: 50, y: 92 },
  { id: "LB", label: "LB", accepts: ["LB"], x: 14, y: 72 },
  { id: "LCB", label: "LCB", accepts: ["CB"], x: 38, y: 78 },
  { id: "RCB", label: "RCB", accepts: ["CB"], x: 62, y: 78 },
  { id: "RB", label: "RB", accepts: ["RB"], x: 86, y: 72 },
  { id: "LCM", label: "LCM", accepts: ["CM", "CAM"], x: 24, y: 48 },
  { id: "CDM", label: "CDM", accepts: ["CDM"], x: 50, y: 60 },
  { id: "RCM", label: "RCM", accepts: ["CM", "CAM"], x: 76, y: 48 },
  { id: "LW", label: "LW", accepts: ["LW"], x: 18, y: 24 },
  { id: "ST", label: "ST", accepts: ["ST"], x: 50, y: 15 },
  { id: "RW", label: "RW", accepts: ["RW"], x: 82, y: 24 },
];

export type Squad = Partial<Record<SlotId, Player>>;

const accepts = (slot: SlotId, p: Player) =>
  SLOTS.find((s) => s.id === slot)!.accepts.some((a) => p.positions.includes(a));

/** Raw slots a player can occupy in the current squad. */
export const slotsForPlayer = (p: Player, squad: Squad): SlotId[] =>
  SLOTS.filter((s) => !squad[s.id] && accepts(s.id, p)).map((s) => s.id);

/* ---------- draft feasibility (never let the user dead-end) ---------- */

function canFill(teams: Team[], openSlots: SlotId[], usedNames: Set<string>): boolean {
  if (teams.length !== openSlots.length) return false;
  const match: Partial<Record<SlotId, number>> = {};
  const tryTeam = (ti: number, seen: Set<SlotId>): boolean => {
    for (const slot of openSlots) {
      if (seen.has(slot)) continue;
      const ok = teams[ti].players.some((p) => !usedNames.has(p.name) && accepts(slot, p));
      if (!ok) continue;
      seen.add(slot);
      const cur = match[slot];
      if (cur === undefined || tryTeam(cur, seen)) {
        match[slot] = ti;
        return true;
      }
    }
    return false;
  };
  for (let i = 0; i < teams.length; i++) if (!tryTeam(i, new Set())) return false;
  return true;
}

/** Slots a player may take that still leave a completable XI. */
export function availableSlots(
  p: Player,
  squad: Squad,
  futureTeams: Team[],
  usedNames: Set<string>,
): SlotId[] {
  if (usedNames.has(p.name)) return [];
  return slotsForPlayer(p, squad).filter((slot) => {
    const open = SLOTS.filter((s) => !squad[s.id] && s.id !== slot).map((s) => s.id);
    const names = new Set(usedNames);
    names.add(p.name);
    return canFill(futureTeams, open, names);
  });
}

/**
 * True when this player is the ONLY remaining man across the given teams who
 * can fill one of the squad's still-empty slots. Such a player must stay
 * selectable even if an opponent has already taken him, or the draft dead-ends.
 */
export function isEssentialFor(
  p: Player,
  squad: Squad,
  teams: Team[],
  usedNames: Set<string>,
): boolean {
  if (usedNames.has(p.name)) return false;
  const pool = teams.flatMap((t) => t.players).filter((x) => !usedNames.has(x.name));
  return SLOTS.filter((s) => !squad[s.id]).some(
    (s) => accepts(s.id, p) && pool.every((x) => x.name === p.name || !accepts(s.id, x)),
  );
}

/** Feasibility check for a whole candidate draft (used by UCL team selection). */
export const draftFeasible = (teams: Team[]) =>
  canFill(
    teams,
    SLOTS.map((s) => s.id),
    new Set(),
  );

const rnd = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = <T>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);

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

function buildDraft(): Team[] {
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

export function generateDraft(): Team[] {
  const allSlots = SLOTS.map((s) => s.id);
  for (let i = 0; i < 60; i++) {
    const teams = buildDraft();
    if (canFill(teams, allSlots, new Set())) return teams;
  }
  return buildDraft();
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
  let pts = 0;
  Object.values(counts).forEach((c) => (pts += (c * (c - 1)) / 2));
  return Math.max(0, Math.min(100, Math.round((pts / 15) * 100)));
}

export interface Strength {
  rating: number;
  chem: number;
  value: number; // 0..1
}

export function strengthOf(squad: Squad): Strength {
  const rating = teamRating(squad);
  const chem = chemistry(squad);
  // Calibrated on real drafts: 82 = weak, 84-85 = average, 86-87 = excellent,
  // 88 = elite, 89+ = near-mythical. Anything below 80 is off the scale.
  const ratingScore = Math.max(0, Math.min(100, ((rating - 80) / 9) * 100));
  const value = (ratingScore * 0.7 + chem * 0.3) / 100;
  return { rating, chem, value: Math.max(0, Math.min(1, value)) };
}

/**
 * Believable-outcome bands. Team score = Team Rating + Chemistry (roughly
 * 120-200 in practice). The quality of the XI sets the *range* of plausible
 * scorelines rather than every result being equally likely:
 *
 *   120-140  heavy defeats, occasional respectable loss
 *   141-160  mostly losses, occasional draw
 *   161-175  close losses and draws, occasional comeback
 *   176-185  draws, narrow wins, extra time / penalties common
 *   186-200  mostly successful comebacks, occasional narrow failure
 */
const RAW_FLOOR = 95; // a careless XI in practice
const RAW_CEIL = 165; // near-perfect draft: elite ratings + deep nationality links

/**
 * Hidden internal strength on the 120-200 scale the bands are defined on,
 * calibrated to the raw Rating + Chemistry totals real drafts actually reach.
 */
export function teamScore(squad: Squad) {
  const raw = teamRating(squad) + chemistry(squad);
  const t = (raw - RAW_FLOOR) / (RAW_CEIL - RAW_FLOOR);
  return Math.round(120 + Math.max(0, Math.min(1, t)) * 80);
}

/** Same 120-200 pipeline but with an externally supplied Chemistry (UCL mode). */
export function teamScoreWithChem(squad: Squad, chem: number) {
  const raw = teamRating(squad) + chem;
  const t = (raw - RAW_FLOOR) / (RAW_CEIL - RAW_FLOOR);
  return Math.round(120 + Math.max(0, Math.min(1, t)) * 80);
}

const BANDS: { at: number; us: number; them: number }[] = [
  { at: 120, us: 0.7, them: 3.2 },
  { at: 140, us: 1.5, them: 2.6 },
  { at: 160, us: 2.7, them: 2.0 },
  { at: 175, us: 4.1, them: 1.5 },
  { at: 185, us: 5.7, them: 1.1 },
  { at: 200, us: 7.6, them: 0.75 },
];

/** Expected full-match goals for both sides, interpolated across the bands. */
export function outcomeProfile(score: number): { us: number; them: number } {
  const s = Math.max(BANDS[0].at, Math.min(BANDS[BANDS.length - 1].at, score));
  for (let i = 0; i < BANDS.length - 1; i++) {
    const a = BANDS[i],
      b = BANDS[i + 1];
    if (s <= b.at) {
      const t = (s - a.at) / (b.at - a.at);
      return { us: a.us + (b.us - a.us) * t, them: a.them + (b.them - a.them) * t };
    }
  }
  const last = BANDS[BANDS.length - 1];
  return { us: last.us, them: last.them };
}

/* ---------- match simulation ---------- */

export type EventKind =
  | "goal"
  | "pen-goal"
  | "pen-miss"
  | "yellow"
  | "red"
  | "second-yellow"
  | "save"
  | "own-goal"
  | "free-kick"
  | "long-range"
  | "post"
  | "info";

export interface MatchEvent {
  minute: number;
  kind: EventKind;
  icon: string;
  side: "us" | "them" | "neutral";
  text: string;
  us: number;
  them: number;
  playerId?: string;
}

export interface Contribution {
  goals: number;
  assists: number;
  yellow: number;
  red: boolean;
  saves: number;
}

export interface ScorerLine {
  name: string;
  minutes: number[];
}

export interface MatchResult {
  events: MatchEvent[];
  us: number;
  them: number;
  extraTime: boolean;
  /** Opportunity-derived xG for head-to-head results; absent in single-player. */
  usXg?: number;
  themXg?: number;
  shootout?: { us: number; them: number; won: boolean };
  won: boolean;
  motm: Player;
  contributions: Record<string, Contribution>;
  ourScorers: ScorerLine[];
  oppScorers: ScorerLine[];
}

const OPPONENTS = [
  "Ronaldinho",
  "Zinedine Zidane",
  "Andriy Shevchenko",
  "Ruud van Nistelrooy",
  "Alessandro Del Piero",
  "Raúl",
  "Rivaldo",
  "Michael Owen",
  "Luís Figo",
  "Pavel Nedvěd",
  "Hernán Crespo",
  "Fernando Morientes",
  "Clarence Seedorf",
  "Roberto Baggio",
  "David Trezeguet",
  "Samuel Eto'o",
  "Thierry Henry",
  "Wayne Rooney",
  "Sergio Agüero",
  "Robin van Persie",
  "Zlatan Ibrahimović",
  "Antoine Griezmann",
  "Luis Suárez",
  "Neymar",
  "Edinson Cavani",
  "Robert Lewandowski",
  "Kylian Mbappé",
  "Vinícius Júnior",
];

const poisson = (lambda: number) => {
  let l = Math.exp(-lambda),
    k = 0,
    p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > l);
  return k - 1;
};

const outfield = (squad: Squad) =>
  (Object.entries(squad) as [SlotId, Player][]).filter(([id]) => id !== "GK");

const weightedPick = (
  entries: [SlotId, Player][],
  weight: (id: SlotId, p: Player) => number,
): Player | null => {
  if (!entries.length) return null;
  const ws = entries.map(([id, p]) => Math.max(0.05, weight(id, p)));
  const total = ws.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < entries.length; i++) {
    r -= ws[i];
    if (r <= 0) return entries[i][1];
  }
  return entries[entries.length - 1][1];
};

/** Goalscorer — never the keeper in normal play. */
const pickScorer = (squad: Squad, available: Set<string>) => {
  const entries = outfield(squad).filter(([, p]) => available.has(p.id));
  return weightedPick(entries, (id, p) => {
    const attack = ["ST", "LW", "RW"].includes(id)
      ? 5
      : ["LCM", "RCM"].includes(id)
        ? 2.2
        : id === "CDM"
          ? 1
          : 0.7;
    return attack * (p.ovr - 60);
  });
};

const pickAssist = (squad: Squad, available: Set<string>, scorerId: string) => {
  const entries = outfield(squad).filter(([, p]) => available.has(p.id) && p.id !== scorerId);
  return weightedPick(entries, (id, p) => {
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
  });
};

const pickFouler = (squad: Squad, available: Set<string>, booked: Set<string>) => {
  const entries = outfield(squad).filter(([, p]) => available.has(p.id));
  return weightedPick(entries, (id, p) => {
    const base =
      id === "CDM"
        ? 4
        : ["LCM", "RCM"].includes(id)
          ? 3
          : ["LB", "RB", "LCB", "RCB"].includes(id)
            ? 3
            : 1;
    // an already-booked player lives on the edge
    return base * (booked.has(p.id) ? 1.25 : 1);
  });
};

const GOAL_TEXT = [
  (n: string) => `${n} sweeps it home — the stadium erupts!`,
  (n: string) => `${n} finds the bottom corner. Belief is spreading.`,
  (n: string) => `A darting run and ${n} finishes with ice in his veins.`,
  (n: string) => `${n} rises highest and buries the header.`,
  (n: string) => `Tap-in for ${n} after a scramble in the six-yard box.`,
];

const SAVE_TEXT = [
  (n: string) => `🧤 Incredible save! ${n} claws it out of the top corner.`,
  (n: string) => `🧤 One-on-one and ${n} stands tall.`,
  (n: string) => `🧤 World-class reflexes from ${n} at point-blank range.`,
  (n: string) => `🧤 ${n} climbs and claims the cross under pressure.`,
];

export function simulateMatch(squad: Squad): MatchResult {
  const s = strengthOf(squad).value;
  const profile = outcomeProfile(teamScore(squad));
  const events: MatchEvent[] = [];
  let us = 0,
    them = 0;
  let momentum = 0;
  const oppGoals: Record<string, number[]> = {};
  const ourGoals: Record<string, number[]> = {};
  const contributions: Record<string, Contribution> = {};
  const all = Object.values(squad) as Player[];
  all.forEach(
    (p) => (contributions[p.id] = { goals: 0, assists: 0, yellow: 0, red: false, saves: 0 }),
  );
  const gk = squad.GK;
  const available = new Set(all.map((p) => p.id));
  const booked = new Set<string>();
  // Discipline budget: sendings off must feel like a genuine turning point.
  const straightRedAllowed = Math.random() < 0.015; // ~1.5% of matches
  let redsShown = 0;

  const add = (
    minute: number,
    kind: EventKind,
    icon: string,
    side: MatchEvent["side"],
    text: string,
    playerId?: string,
  ) => {
    events.push({ minute, kind, icon, side, text, us, them, playerId });
  };

  const runPeriod = (from: number, to: number) => {
    const span = to - from;
    const menPenalty = 1 - (all.length - available.size) * 0.18;
    // Goal expectancy comes from the strength band, so the scoreline stays in the
    // believable range for this XI. Momentum only nudges it inside that range.
    const usLambda = profile.us * (span / 90) * (1 + momentum * 0.12) * menPenalty;
    const themLambda = profile.them * (span / 90) * (1 - momentum * 0.08) * (2 - menPenalty);
    const minutes = (n: number) =>
      Array.from({ length: n }, () => from + 1 + Math.floor(Math.random() * span)).sort(
        (a, b) => a - b,
      );

    const timeline: { m: number; who: "us" | "them" | "card" }[] = [];
    minutes(poisson(usLambda)).forEach((m) => timeline.push({ m, who: "us" }));
    minutes(poisson(themLambda)).forEach((m) => timeline.push({ m, who: "them" }));
    minutes(Math.random() < 0.85 ? 1 + Math.floor(Math.random() * 3) : 0).forEach((m) =>
      timeline.push({ m, who: "card" }),
    );
    timeline.sort((a, b) => a.m - b.m);

    for (const t of timeline) {
      if (t.who === "us") {
        const p = pickScorer(squad, available);
        if (!p) continue;
        // keeper only ever scores in the dying seconds — and even then, barely
        const roll = Math.random();
        us++;
        contributions[p.id].goals++;
        (ourGoals[p.name] ??= []).push(t.m);
        const assist =
          roll > 0.31 && Math.random() < 0.62 ? pickAssist(squad, available, p.id) : null;
        if (assist) contributions[assist.id].assists++;
        if (roll < 0.08)
          add(
            t.m,
            "pen-goal",
            "⚽",
            "us",
            `${p.name} sends the keeper the wrong way from the spot.`,
            p.id,
          );
        else if (roll < 0.16)
          add(
            t.m,
            "free-kick",
            "🎯",
            "us",
            `${p.name} curls a free kick over the wall and in!`,
            p.id,
          );
        else if (roll < 0.26)
          add(
            t.m,
            "long-range",
            "💥",
            "us",
            `${p.name} lets fly from 25 yards — unstoppable!`,
            p.id,
          );
        else
          add(
            t.m,
            "goal",
            "⚽",
            "us",
            GOAL_TEXT[Math.floor(Math.random() * GOAL_TEXT.length)](p.name) +
              (assist ? ` Assist: ${assist.name}.` : ""),
            p.id,
          );
        momentum = Math.min(2, momentum + 1);
      } else if (t.who === "them") {
        const roll = Math.random();
        if (roll < 0.24 && gk) {
          if (contributions[gk.id]) contributions[gk.id].saves++;
          add(
            t.m,
            "save",
            "🧤",
            "them",
            SAVE_TEXT[Math.floor(Math.random() * SAVE_TEXT.length)](gk.name).slice(2).trim(),
            gk.id,
          );
          continue;
        }
        if (roll < 0.31) {
          add(t.m, "post", "🪵", "them", `Off the post — inches from a killer away goal.`);
          continue;
        }
        if (roll < 0.37) {
          if (gk && contributions[gk.id]) contributions[gk.id].saves++;
          add(
            t.m,
            "pen-miss",
            "❌",
            "them",
            gk
              ? `Penalty saved! ${gk.name} guesses right and keeps the dream alive.`
              : `Penalty missed!`,
            gk?.id,
          );
          momentum = Math.min(2, momentum + 1);
          continue;
        }
        const taken = Object.keys(oppGoals);
        const pool = OPPONENTS.filter((n) => !taken.includes(n));
        const name = rnd(pool.length ? pool : OPPONENTS);
        them++;
        (oppGoals[name] ??= []).push(t.m);
        add(t.m, "goal", "⚽", "them", `${name} silences the crowd with a clinical finish.`);
        momentum = Math.max(-2, momentum - 1);
      } else {
        const p = pickFouler(squad, available, booked);
        if (!p) continue;
        const redQuota = redsShown === 0 ? 1 : 0.04; // 2nd red in a match: exceptionally rare
        const straightRed = straightRedAllowed && redsShown === 0 && Math.random() < 0.35;
        if (straightRed) {
          available.delete(p.id);
          contributions[p.id].red = true;
          redsShown++;
          add(
            t.m,
            "red",
            "🟥",
            "us",
            `Straight red for ${p.name} — a reckless lunge. Ten men chasing a miracle.`,
            p.id,
          );
          momentum = Math.max(-2, momentum - 2);
        } else if (booked.has(p.id) && Math.random() < 0.04 * redQuota) {
          available.delete(p.id);
          booked.delete(p.id);
          contributions[p.id].yellow++;
          contributions[p.id].red = true;
          redsShown++;
          add(
            t.m,
            "second-yellow",
            "🟨🟥",
            "us",
            `Second yellow for ${p.name} — sent off. Down to ten.`,
            p.id,
          );
          momentum = Math.max(-2, momentum - 1);
        } else if (booked.has(p.id)) {
          add(
            t.m,
            "info",
            "😬",
            "us",
            `${p.name} escapes a second yellow — the referee opts for a final warning.`,
            p.id,
          );
        } else {
          booked.add(p.id);
          contributions[p.id].yellow++;
          add(
            t.m,
            "yellow",
            "🟨",
            "us",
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

  // very rare: keeper up for a last-gasp corner
  if (gk && available.has(gk.id) && us - them === 4 && Math.random() < 0.12) {
    us++;
    contributions[gk.id].goals++;
    (ourGoals[gk.name] ??= []).push(90);
    add(
      90,
      "goal",
      "⚽",
      "us",
      `${gk.name} is up for the corner — and the goalkeeper heads it in! Unbelievable scenes.`,
      gk.id,
    );
  }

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
    let u = 0,
      t = 0;
    const conv = 0.68 + s * 0.18;
    for (let i = 0; i < 5; i++) {
      if (Math.random() < conv) u++;
      if (Math.random() < 0.75) t++;
    }
    while (u === t) {
      if (Math.random() < conv) u++;
      if (Math.random() < 0.75) t++;
    }
    shootout = { us: u, them: t, won: u > t };
    if (gk) contributions[gk.id].saves += Math.max(0, 5 - t);
  }

  const won = agg() > 5 || (shootout ? shootout.won : false);
  const motm =
    all.slice().sort((a, b) => {
      const ca = contributions[a.id],
        cb = contributions[b.id];
      const score = (c: Contribution, p: Player) =>
        c.goals * 10 + c.assists * 6 + c.saves * 2.5 - c.yellow - (c.red ? 12 : 0) + p.ovr / 20;
      return score(cb, b) - score(ca, a);
    })[0] ?? all[0];

  const toLines = (rec: Record<string, number[]>): ScorerLine[] =>
    Object.entries(rec)
      .map(([name, minutes]) => ({ name, minutes: minutes.slice().sort((a, b) => a - b) }))
      .sort((a, b) => a.minutes[0] - b.minutes[0]);

  return {
    events,
    us,
    them,
    extraTime,
    shootout,
    won,
    motm,
    contributions,
    ourScorers: toLines(ourGoals),
    oppScorers: toLines(oppGoals),
  };
}

/* ---------- end screen copy ---------- */

export function outcomeCopy(res: MatchResult) {
  const agg = res.us - res.them;
  if (res.won && res.shootout)
    return { title: "Nerves Of Steel", sub: "Twelve yards from oblivion. They held their nerve." };
  if (res.won && res.extraTime)
    return {
      title: "Miracle Under The Lights",
      sub: "Extra time. Extra legend. Football will not forget this.",
    };
  if (res.won)
    return {
      title: rnd(["Football Immortality", "Against All Odds", "Comeback Complete"]),
      sub: "Five goals down. Eleven names carved into history.",
    };
  if (res.shootout)
    return {
      title: "Agony From The Spot",
      sub: "They came all this way to fall at the final kick.",
    };
  if (agg === 5) return { title: "So Near", sub: "Level on aggregate, and still it slipped away." };
  if (agg >= 3) return { title: "Heartbreak", sub: "A glorious night that ended one push short." };
  if (agg >= 1)
    return { title: "Cruel Ending", sub: "Pride restored. The tie was always out of reach." };
  if (agg >= -1) return { title: "Reality Check", sub: "The deficit was too heavy to carry." };
  if (agg >= -3)
    return { title: "Outclassed", sub: "The visitors never looked like letting it slip." };
  return {
    title: "Total Humiliation",
    sub: "A night the supporters will try very hard to forget.",
  };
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
