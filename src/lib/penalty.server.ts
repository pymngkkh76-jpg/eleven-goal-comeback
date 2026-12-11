import type { Squad, SlotId } from "@/game/engine";
import { PLAYER_BY_ID, seedFrom, simulateVersus } from "@/game/versus";
import { UCL_PLAYER_BY_ID, uclStrengthOf } from "@/game/ucl/adapter";
import { applyPenaltyOutcomes, type PenaltyOutcome } from "@/game/livePenalties";
import { isGoal, type Dir, type ShootSide } from "@/game/shootout";

export async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
export type Admin = Awaited<ReturnType<typeof admin>>;

/** Presence window: a manager polling every ~1.5s is online; 20s of silence means away. */
export const ONLINE_MS = 20000;
/** A manager's own stamp is refreshed at most this often, to keep room writes low. */
const STAMP_EVERY_MS = 4000;

/**
 * Loads the room, confirms membership and generation, and rebuilds both XIs.
 * With `touch`, every call from a manager also counts as a heartbeat.
 */
export async function roomContext(
  client: Admin,
  room: string,
  device: string,
  generation: number,
  touch = true,
) {
  const { data: r } = await client.from("mp_rooms").select("*").eq("id", room).maybeSingle();
  if (!r || (r.host_device !== device && r.guest_device !== device)) throw new Error("Not in this room.");
  if (r.generation !== generation) throw new Error("Stale match.");
  const side: ShootSide = r.host_device === device ? "host" : "guest";
  if (touch) {
    const mine = side === "host" ? r.host_seen_at : r.guest_seen_at;
    if (!mine || Date.now() - new Date(mine).getTime() > STAMP_EVERY_MS) {
      const stamp = new Date().toISOString();
      await client
        .from("mp_rooms")
        .update(side === "host" ? { host_seen_at: stamp } : { guest_seen_at: stamp })
        .eq("id", room);
    }
  }
  const { data: picks } = await client.from("mp_picks").select("device_id,player_id,slot").eq("room_id", room);
  const squad = (dev: string | null) => {
    const s: Squad = {};
    for (const p of picks ?? []) {
      if (p.device_id !== dev) continue;
      const player = PLAYER_BY_ID[p.player_id] ?? UCL_PLAYER_BY_ID[p.player_id];
      if (player) s[p.slot as SlotId] = player;
    }
    return s;
  };
  const squads = { host: squad(r.host_device), guest: squad(r.guest_device) };
  return { r, side, squads };
}

export type RoomContext = Awaited<ReturnType<typeof roomContext>>;

/** Pure presence rule, shared with tests. */
export const isOnline = (seenAt: string | null | undefined, now: number) =>
  Boolean(seenAt && now - new Date(seenAt).getTime() < ONLINE_MS);

/** Read at response time, so it reflects the opponent's latest heartbeat rather than an earlier read. */
export async function opponentOnline(client: Admin, room: string, side: ShootSide) {
  const { data } = await client.from("mp_rooms").select("host_seen_at,guest_seen_at").eq("id", room).maybeSingle();
  return isOnline(side === "host" ? data?.guest_seen_at : data?.host_seen_at, Date.now());
}

export async function loadLiveOutcomes(client: Admin, room: string, generation: number) {
  const { data: rows } = await client
    .from("mp_live_penalties")
    .select("*")
    .eq("room_id", room)
    .eq("generation", generation);
  const { data: choices } = await client
    .from("mp_live_penalty_choices")
    .select("event_index,side,direction,taker_id")
    .eq("room_id", room)
    .eq("generation", generation);
  const outcomes: Record<number, PenaltyOutcome> = {};
  for (const row of rows ?? [])
    if (row.outcome && row.taker_id) outcomes[row.event_index] = { takerId: row.taker_id, goal: row.outcome === "goal" };
  return { rows: rows ?? [], choices: choices ?? [], outcomes };
}

/**
 * Settles an in-match penalty once both private choices exist. The outcome is a
 * pure function of the two immutable choices and is written with a
 * compare-and-set, so retries and concurrent calls can never score it twice.
 */
export async function settleLivePenalty(client: Admin, room: string, generation: number, event: number) {
  const { data: row } = await client
    .from("mp_live_penalties")
    .select("attack_side,outcome")
    .eq("room_id", room)
    .eq("generation", generation)
    .eq("event_index", event)
    .maybeSingle();
  if (!row || row.outcome) return false;
  const { data: choices } = await client
    .from("mp_live_penalty_choices")
    .select("side,direction,taker_id")
    .eq("room_id", room)
    .eq("generation", generation)
    .eq("event_index", event);
  const shot = choices?.find((x) => x.side === row.attack_side);
  const save = choices?.find((x) => x.side !== row.attack_side);
  if (!shot?.taker_id || !save) return false;
  const stamp = new Date().toISOString();
  await client
    .from("mp_live_penalties")
    .update({
      outcome: isGoal(shot.direction as Dir, save.direction as Dir) ? "goal" : "save",
      taker_id: shot.taker_id,
      resolved_at: stamp,
      updated_at: stamp,
    })
    .eq("room_id", room)
    .eq("generation", generation)
    .eq("event_index", event)
    .is("outcome", null);
  return true;
}

/** The authoritative match: the deterministic simulation plus every settled penalty. */
export function authoritativePlan(
  c: RoomContext,
  room: string,
  generation: number,
  outcomes: Record<number, PenaltyOutcome>,
  shootout?: { home: number; away: number; winner: "home" | "away" } | null,
) {
  const { host, guest } = c.squads;
  if (Object.keys(host).length !== 11 || Object.keys(guest).length !== 11) return null;
  const chems = c.r.mode === "ucl" ? { home: uclStrengthOf(host).chem, away: uclStrengthOf(guest).chem } : null;
  const sim = simulateVersus(host, guest, seedFrom(`${room}:${generation}`), chems);
  return { sim, plan: applyPenaltyOutcomes(sim, { home: host, away: guest }, outcomes, shootout) };
}

/**
 * The final score and winner as the server knows them: settled in-match
 * penalties applied, and a level match decided by its interactive shootout.
 * Throws while anything is still undecided, so nothing provisional is recorded.
 */
export async function authoritativeFinal(
  client: Admin,
  room: string,
  generation: number,
  hostDevice: string,
  guestDevice: string,
) {
  const c = await roomContext(client, room, hostDevice, generation, false);
  if (c.r.host_device !== hostDevice || c.r.guest_device !== guestDevice) throw new Error("Not in this room.");
  const live = await loadLiveOutcomes(client, room, generation);
  const auth = authoritativePlan(c, room, generation, live.outcomes);
  if (!auth) throw new Error("Draft incomplete.");
  if (auth.plan.nextPending !== null) throw new Error("Penalty still in progress.");
  const { home, away } = auth.plan.result;
  if (home !== away) return { home, away, winner: (home > away ? "host" : "guest") as ShootSide };
  const { data: shootout } = await client
    .from("mp_shootouts")
    .select("winner")
    .eq("room_id", room)
    .eq("generation", generation)
    .maybeSingle();
  if (!shootout?.winner) throw new Error("Shootout still in progress.");
  return { home, away, winner: shootout.winner as ShootSide };
}
