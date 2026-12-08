import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Squad, SlotId } from "@/game/engine";
import { PLAYER_BY_ID, seedFrom, simulateVersus } from "@/game/versus";
import { UCL_PLAYER_BY_ID, uclStrengthOf } from "@/game/ucl/adapter";
import {
  submitChoice,
  validTakers,
  viewFor,
  winnerOf,
  type Dir,
  type Kick,
  type ShootSide,
  type ShootoutState,
} from "@/game/shootout";

const base = { room: z.string().uuid(), device: z.string().uuid(), generation: z.number().int().min(0) };

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
type Admin = Awaited<ReturnType<typeof admin>>;

/** Loads the room, confirms membership/generation and rebuilds both XIs. */
async function context(client: Admin, room: string, device: string, generation: number) {
  const { data: r } = await client.from("mp_rooms").select("*").eq("id", room).maybeSingle();
  if (!r || (r.host_device !== device && r.guest_device !== device)) throw new Error("Not in this room.");
  if (r.generation !== generation) throw new Error("Stale match.");
  const side: ShootSide = r.host_device === device ? "host" : "guest";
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
  const now = Date.now();
  const seen = side === "host" ? r.guest_seen_at : r.host_seen_at;
  const oppOnline = Boolean(seen && now - new Date(seen).getTime() < 15000);
  return { r, side, squads, oppOnline };
}

/** Re-runs the deterministic match server-side: shootouts only follow a real draw. */
function endedLevel(mode: string, room: string, generation: number, squads: { host: Squad; guest: Squad }) {
  if (Object.keys(squads.host).length !== 11 || Object.keys(squads.guest).length !== 11) return false;
  const chems =
    mode === "ucl" ? { home: uclStrengthOf(squads.host).chem, away: uclStrengthOf(squads.guest).chem } : null;
  const v = simulateVersus(
    squads.host,
    squads.guest,
    seedFrom(`${room}:${generation}`),
    chems,
    undefined,
    { interactiveShootout: true },
  );
  return v.home === v.away;
}

async function loadState(client: Admin, room: string, generation: number, side: ShootSide) {
  const { data: row } = await client
    .from("mp_shootouts")
    .select("*")
    .eq("room_id", room)
    .eq("generation", generation)
    .maybeSingle();
  if (!row) return null;
  const { data: choices } = await client
    .from("mp_shootout_choices")
    .select("side,direction")
    .eq("room_id", room)
    .eq("generation", generation)
    .eq("kick_index", row.kick_count);
  const pending: ShootoutState["pending"] = {};
  for (const c of choices ?? []) pending[c.side as ShootSide] = c.direction as Dir;
  const state: ShootoutState = {
    first: row.first_side as ShootSide,
    takers: {
      host: (row.host_takers as string[] | null) ?? null,
      guest: (row.guest_takers as string[] | null) ?? null,
    },
    kicks: (row.kicks as unknown as Kick[]) ?? [],
    pending,
  };
  void side;
  return { row, state };
}

async function respond(client: Admin, room: string, generation: number, side: ShootSide, oppOnline: boolean) {
  const loaded = await loadState(client, room, generation, side);
  if (!loaded) return { status: "none" as const };
  return { status: "ok" as const, view: viewFor(loaded.state, side), oppOnline };
}

export const shootoutStateServer = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object(base).parse(d))
  .handler(async ({ data }) => {
    const client = await admin();
    const c = await context(client, data.room, data.device, data.generation);
    // Mark presence so a paused opponent sees this manager return.
    await client
      .from("mp_rooms")
      .update(c.side === "host" ? { host_seen_at: new Date().toISOString() } : { guest_seen_at: new Date().toISOString() })
      .eq("id", data.room);
    let res = await respond(client, data.room, data.generation, c.side, c.oppOnline);
    if (res.status === "none") {
      if (!endedLevel(c.r.mode, data.room, data.generation, c.squads)) throw new Error("No shootout for this match.");
      // First kicker drawn once; the primary key makes concurrent inits a no-op.
      const first: ShootSide = crypto.getRandomValues(new Uint8Array(1))[0]! % 2 === 0 ? "host" : "guest";
      await client
        .from("mp_shootouts")
        .upsert({ room_id: data.room, generation: data.generation, first_side: first }, { onConflict: "room_id,generation", ignoreDuplicates: true });
      res = await respond(client, data.room, data.generation, c.side, c.oppOnline);
    }
    return res;
  });

export const shootoutTakersServer = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ ...base, takers: z.array(z.string().min(1).max(80)).length(5) }).parse(d))
  .handler(async ({ data }) => {
    const client = await admin();
    const c = await context(client, data.room, data.device, data.generation);
    const squadIds = Object.values(c.squads[c.side]).map((p) => p!.id);
    const takers = validTakers(data.takers, squadIds);
    if (!takers) throw new Error("Pick five different players from your XI.");
    const col = c.side === "host" ? "host_takers" : "guest_takers";
    // Only fills an empty column, so a locked order can never be replaced.
    await client
      .from("mp_shootouts")
      .update(
        c.side === "host"
          ? { host_takers: takers, updated_at: new Date().toISOString() }
          : { guest_takers: takers, updated_at: new Date().toISOString() },
      )
      .eq("room_id", data.room)
      .eq("generation", data.generation)
      .is(col, null);
    return respond(client, data.room, data.generation, c.side, c.oppOnline);
  });

export const shootoutChooseServer = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ ...base, kick: z.number().int().min(0).max(200), dir: z.enum(["L", "C", "R"]) }).parse(d),
  )
  .handler(async ({ data }) => {
    const client = await admin();
    const c = await context(client, data.room, data.device, data.generation);
    const loaded = await loadState(client, data.room, data.generation, c.side);
    if (!loaded) throw new Error("No shootout.");
    const result = submitChoice(loaded.state, c.side, data.dir, data.kick);
    if (!result.ok) return { ...(await respond(client, data.room, data.generation, c.side, c.oppOnline)), rejected: result.error };
    // The primary key rejects a second choice for this kick/side.
    const { error } = await client.from("mp_shootout_choices").insert({
      room_id: data.room,
      generation: data.generation,
      kick_index: data.kick,
      side: c.side,
      direction: data.dir,
    });
    if (error) return { ...(await respond(client, data.room, data.generation, c.side, c.oppOnline)), rejected: "Already locked in." };
    await resolveIfReady(client, data.room, data.generation, c.side);
    return respond(client, data.room, data.generation, c.side, c.oppOnline);
  });

/** Reveals a kick once both choices exist; compare-and-set on kick_count stops double advancement. */
async function resolveIfReady(client: Admin, room: string, generation: number, side: ShootSide) {
  const loaded = await loadState(client, room, generation, side);
  if (!loaded) return;
  const { state, row } = loaded;
  if (!state.pending.host || !state.pending.guest) return;
  const kicker = state.kicks.length % 2 === 0 ? state.first : state.first === "host" ? "guest" : "host";
  const outcome = submitChoice({ ...state, pending: { [kicker === "host" ? "guest" : "host"]: state.pending[kicker === "host" ? "guest" : "host"] } }, kicker, state.pending[kicker]!, state.kicks.length);
  if (!outcome.ok || !outcome.resolved) return;
  const kicks = outcome.state.kicks;
  await client
    .from("mp_shootouts")
    .update({
      kicks: kicks as unknown as never,
      kick_count: kicks.length,
      winner: winnerOf(kicks),
      updated_at: new Date().toISOString(),
    })
    .eq("room_id", room)
    .eq("generation", generation)
    .eq("kick_count", row.kick_count);
}
