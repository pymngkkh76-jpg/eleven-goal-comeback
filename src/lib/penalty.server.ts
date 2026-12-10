import type { Squad, SlotId } from "@/game/engine";
import { PLAYER_BY_ID, seedFrom, simulateVersus } from "@/game/versus";
import { UCL_PLAYER_BY_ID, uclStrengthOf } from "@/game/ucl/adapter";
import { applyPenaltyOutcomes, type PenaltyOutcome } from "@/game/livePenalties";
import type { ShootSide } from "@/game/shootout";

export async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
export type Admin = Awaited<ReturnType<typeof admin>>;

/** Presence window: a manager polling every ~2s is online; 20s of silence means away. */
export const ONLINE_MS = 20000;

/** Loads the room, confirms membership/generation, marks this manager present and rebuilds both XIs. */
export async function roomContext(client: Admin, room: string, device: string, generation: number) {
  const { data: r } = await client.from("mp_rooms").select("*").eq("id", room).maybeSingle();
  if (!r || (r.host_device !== device && r.guest_device !== device)) throw new Error("Not in this room.");
  if (r.generation !== generation) throw new Error("Stale match.");
  const side: ShootSide = r.host_device === device ? "host" : "guest";
  const now = new Date();
  await client
    .from("mp_rooms")
    .update(side === "host" ? { host_seen_at: now.toISOString() } : { guest_seen_at: now.toISOString() })
    .eq("id", room);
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
  const seen = side === "host" ? r.guest_seen_at : r.host_seen_at;
  const oppOnline = Boolean(seen && now.getTime() - new Date(seen).getTime() < ONLINE_MS);
  return { r, side, squads, oppOnline };
}

export type RoomContext = Awaited<ReturnType<typeof roomContext>>;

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

/** The authoritative match: the deterministic simulation plus every settled penalty. */
export function authoritativePlan(c: RoomContext, room: string, generation: number, outcomes: Record<number, PenaltyOutcome>) {
  const { host, guest } = c.squads;
  if (Object.keys(host).length !== 11 || Object.keys(guest).length !== 11) return null;
  const chems = c.r.mode === "ucl" ? { home: uclStrengthOf(host).chem, away: uclStrengthOf(guest).chem } : null;
  const sim = simulateVersus(host, guest, seedFrom(`${room}:${generation}`), chems);
  return { sim, plan: applyPenaltyOutcomes(sim, { home: host, away: guest }, outcomes) };
}
