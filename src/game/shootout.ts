/**
 * Interactive head-to-head penalty shootout. Pure rules shared by the server
 * (authoritative resolution) and tests. No ratings or randomness: a kick is a
 * GOAL when shot and save directions differ, SAVED when they match.
 */
export type Dir = "L" | "C" | "R";
export type ShootSide = "host" | "guest";
export const DIRS: Dir[] = ["L", "C", "R"];
/** Every manager orders the whole XI; the order repeats once all eleven have kicked. */
export const TAKERS = 11;
/** Standard regulation kicks per team before sudden death. */
export const REGULATION = 5;

export interface Kick {
  index: number;
  side: ShootSide;
  taker: string;
  shot: Dir;
  save: Dir;
  goal: boolean;
}

export interface ShootoutState {
  first: ShootSide;
  takers: { host: string[] | null; guest: string[] | null };
  kicks: Kick[];
  /** Private, never sent to the opponent. Only the current kick. */
  pending: { host?: Dir; guest?: Dir };
}

export const other = (s: ShootSide): ShootSide => (s === "host" ? "guest" : "host");
export const isGoal = (shot: Dir, save: Dir) => shot !== save;
export const kickerSide = (index: number, first: ShootSide): ShootSide =>
  index % 2 === 0 ? first : other(first);
export const takerSlot = (index: number) => Math.floor(index / 2) % TAKERS;

export function tally(kicks: Kick[]) {
  const t = { host: 0, guest: 0, hostTaken: 0, guestTaken: 0 };
  for (const k of kicks) {
    if (k.side === "host") {
      t.hostTaken++;
      if (k.goal) t.host++;
    } else {
      t.guestTaken++;
      if (k.goal) t.guest++;
    }
  }
  return t;
}

export function winnerOf(kicks: Kick[]): ShootSide | null {
  const t = tally(kicks);
  if (t.hostTaken <= REGULATION && t.guestTaken <= REGULATION) {
    const leftH = REGULATION - t.hostTaken;
    const leftG = REGULATION - t.guestTaken;
    if (t.host > t.guest + leftG) return "host";
    if (t.guest > t.host + leftH) return "guest";
    if (leftH > 0 || leftG > 0) return null;
  }
  // Sudden death: decided only once both have taken the same number.
  if (t.hostTaken === t.guestTaken && t.host !== t.guest) return t.host > t.guest ? "host" : "guest";
  return null;
}

export function validTakers(ids: unknown, squadIds: string[]): string[] | null {
  if (squadIds.length !== TAKERS || !Array.isArray(ids) || ids.length !== TAKERS) return null;
  const set = new Set(ids);
  if (set.size !== TAKERS || !ids.every((id) => typeof id === "string" && squadIds.includes(id)))
    return null;
  return ids as string[];
}

export type SubmitResult =
  | { ok: true; state: ShootoutState; resolved: Kick | null }
  | { ok: false; error: string };

export function submitChoice(
  state: ShootoutState,
  side: ShootSide,
  dir: Dir,
  kickIndex: number,
): SubmitResult {
  if (!DIRS.includes(dir)) return { ok: false, error: "Invalid direction." };
  if (!state.takers.host || !state.takers.guest) return { ok: false, error: "Takers not locked." };
  if (winnerOf(state.kicks)) return { ok: false, error: "Shootout is over." };
  if (kickIndex !== state.kicks.length) return { ok: false, error: "Stale kick." };
  if (state.pending[side]) return { ok: false, error: "Already locked in." };
  const pending = { ...state.pending, [side]: dir };
  if (!pending.host || !pending.guest)
    return { ok: true, state: { ...state, pending }, resolved: null };
  const kicker = kickerSide(kickIndex, state.first);
  const shot = pending[kicker]!;
  const save = pending[other(kicker)]!;
  const kick: Kick = {
    index: kickIndex,
    side: kicker,
    taker: state.takers[kicker]![takerSlot(kickIndex)]!,
    shot,
    save,
    goal: isGoal(shot, save),
  };
  return { ok: true, state: { ...state, kicks: [...state.kicks, kick], pending: {} }, resolved: kick };
}

/** What one manager may see. Never contains the opponent's pending choice. */
export interface ShootoutView {
  first: ShootSide;
  me: ShootSide;
  myTakers: string[] | null;
  oppTakersLocked: boolean;
  takers: { host: string[]; guest: string[] } | null;
  kicks: Kick[];
  nextIndex: number;
  kicker: ShootSide;
  myChoice: Dir | null;
  oppLocked: boolean;
  score: { host: number; guest: number };
  winner: ShootSide | null;
}

export function viewFor(state: ShootoutState, me: ShootSide): ShootoutView {
  const t = tally(state.kicks);
  const both = state.takers.host && state.takers.guest;
  return {
    first: state.first,
    me,
    myTakers: state.takers[me],
    oppTakersLocked: Boolean(state.takers[other(me)]),
    takers: both ? { host: state.takers.host!, guest: state.takers.guest! } : null,
    kicks: state.kicks,
    nextIndex: state.kicks.length,
    kicker: kickerSide(state.kicks.length, state.first),
    myChoice: state.pending[me] ?? null,
    oppLocked: Boolean(state.pending[other(me)]),
    score: { host: t.host, guest: t.guest },
    winner: winnerOf(state.kicks),
  };
}


/** Default kicking order: forwards, midfielders, defenders, then the goalkeeper. */
export const DEFAULT_ORDER_SLOTS = ["ST", "LW", "RW", "LCM", "RCM", "CDM", "LB", "RB", "LCB", "RCB", "GK"] as const;
export function defaultOrder(squad: Partial<Record<string, { id: string }>>): string[] {
  return DEFAULT_ORDER_SLOTS.flatMap((slot) => {
    const p = squad[slot];
    return p ? [p.id] : [];
  });
}
