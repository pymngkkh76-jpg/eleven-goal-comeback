import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  TAKERS,
  submitChoice,
  validTakers,
  viewFor,
  winnerOf,
  type Dir,
  type Kick,
  type ShootSide,
  type ShootoutState,
  type ShootoutView,
} from "@/game/shootout";
import {
  admin,
  authoritativePlan,
  loadLiveOutcomes,
  opponentOnline,
  roomContext,
  type Admin,
  type RoomContext,
} from "./penalty.server";

const base = { room: z.string().uuid(), device: z.string().uuid(), generation: z.number().int().min(0) };

export type ShootoutResponse =
  | { status: "none" }
  | { status: "ok"; view: ShootoutView; oppOnline: boolean; rejected?: string };

/** A shootout only follows a match that is level once every in-match penalty is settled. */
async function endedLevel(client: Admin, c: RoomContext, room: string, generation: number) {
  const live = await loadLiveOutcomes(client, room, generation);
  const auth = authoritativePlan(c, room, generation, live.outcomes);
  if (!auth || auth.plan.nextPending !== null) return false;
  return auth.plan.result.home === auth.plan.result.away;
}

async function loadState(client: Admin, room: string, generation: number) {
  const { data: row } = await client
    .from("mp_shootouts")
    .select("*")
    .eq("room_id", room)
    .eq("generation", generation)
    .maybeSingle();
  if (!row) return null;
  // Only choices for the kick in progress are read; earlier ones live in `kicks`.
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
  return { row, state };
}

/** Reveals a kick once both choices exist; compare-and-set on kick_count stops double advancement. */
async function resolveIfReady(client: Admin, room: string, generation: number) {
  const loaded = await loadState(client, room, generation);
  if (!loaded) return null;
  const { state, row } = loaded;
  if (!state.pending.host || !state.pending.guest) return loaded;
  const first = submitChoice({ ...state, pending: {} }, "host", state.pending.host, state.kicks.length);
  if (!first.ok) return loaded;
  const outcome = submitChoice(first.state, "guest", state.pending.guest, state.kicks.length);
  if (!outcome.ok || !outcome.resolved) return loaded;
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
  return loadState(client, room, generation);
}

async function respond(client: Admin, room: string, generation: number, side: ShootSide): Promise<ShootoutResponse> {
  // Also self-heals a kick whose two choices landed but whose reveal never ran.
  const loaded = await resolveIfReady(client, room, generation);
  if (!loaded) return { status: "none" };
  return { status: "ok", view: viewFor(loaded.state, side), oppOnline: await opponentOnline(client, room, side) };
}

export const shootoutStateServer = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object(base).parse(d))
  .handler(async ({ data }): Promise<ShootoutResponse> => {
    const client = await admin();
    const c = await roomContext(client, data.room, data.device, data.generation);
    let res = await respond(client, data.room, data.generation, c.side);
    if (res.status === "none") {
      if (!(await endedLevel(client, c, data.room, data.generation))) throw new Error("No shootout for this match.");
      // First kicker drawn once; the primary key makes concurrent inits a no-op.
      const first: ShootSide = crypto.getRandomValues(new Uint8Array(1))[0]! % 2 === 0 ? "host" : "guest";
      await client
        .from("mp_shootouts")
        .upsert({ room_id: data.room, generation: data.generation, first_side: first }, { onConflict: "room_id,generation", ignoreDuplicates: true });
      res = await respond(client, data.room, data.generation, c.side);
    }
    return res;
  });

export const shootoutTakersServer = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ ...base, takers: z.array(z.string().min(1).max(80)).length(TAKERS) }).parse(d))
  .handler(async ({ data }): Promise<ShootoutResponse> => {
    const client = await admin();
    const c = await roomContext(client, data.room, data.device, data.generation);
    const squadIds = Object.values(c.squads[c.side]).map((p) => p!.id);
    const takers = validTakers(data.takers, squadIds);
    if (!takers) throw new Error("Order all eleven players from your XI, each exactly once.");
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
    return respond(client, data.room, data.generation, c.side);
  });

export const shootoutChooseServer = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ ...base, kick: z.number().int().min(0).max(400), dir: z.enum(["L", "C", "R"]) }).parse(d),
  )
  .handler(async ({ data }): Promise<ShootoutResponse> => {
    const client = await admin();
    const c = await roomContext(client, data.room, data.device, data.generation);
    const loaded = await loadState(client, data.room, data.generation);
    if (!loaded) throw new Error("No shootout.");
    const reject = async (rejected: string): Promise<ShootoutResponse> => {
      const res = await respond(client, data.room, data.generation, c.side);
      return res.status === "ok" ? { ...res, rejected } : res;
    };
    const result = submitChoice(loaded.state, c.side, data.dir, data.kick);
    if (!result.ok) return reject(result.error);
    // The primary key rejects a second choice for this kick and side.
    const { error } = await client.from("mp_shootout_choices").insert({
      room_id: data.room,
      generation: data.generation,
      kick_index: data.kick,
      side: c.side,
      direction: data.dir,
    });
    if (error) return reject("Already locked in.");
    return respond(client, data.room, data.generation, c.side);
  });
