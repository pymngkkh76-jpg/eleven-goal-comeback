import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { attackSideOf } from "@/game/livePenalties";
import { isGoal, type Dir, type ShootSide } from "@/game/shootout";
import { admin, authoritativePlan, loadLiveOutcomes, roomContext, type Admin, type RoomContext } from "./penalty.server";

const base = { room: z.string().uuid(), device: z.string().uuid(), generation: z.number().int().min(0) };
const toShoot = (s: "home" | "away"): ShootSide => (s === "home" ? "host" : "guest");

export interface SettledPenalty {
  index: number;
  attack: ShootSide;
  takerId: string;
  shot: Dir;
  save: Dir;
  goal: boolean;
  resolvedAt: string;
}
export interface PendingPenalty {
  index: number;
  minute: number;
  attack: ShootSide;
  myChoice: Dir | null;
  myTaker: string | null;
  oppLocked: boolean;
}
export interface LiveMatchView {
  me: ShootSide;
  oppOnline: boolean;
  settled: SettledPenalty[];
  pending: PendingPenalty | null;
}

async function view(client: Admin, c: RoomContext, room: string, generation: number): Promise<LiveMatchView> {
  const live = await loadLiveOutcomes(client, room, generation);
  const auth = authoritativePlan(c, room, generation, live.outcomes);
  if (!auth) throw new Error("Draft incomplete.");
  const { sim, plan } = auth;
  const settled: SettledPenalty[] = [];
  for (const row of live.rows) {
    if (!row.outcome || !row.taker_id || !row.resolved_at) continue;
    const atk = row.attack_side as ShootSide;
    const pick = (s: ShootSide) => live.choices.find((x) => x.event_index === row.event_index && x.side === s);
    const shot = pick(atk)?.direction as Dir | undefined;
    const save = pick(atk === "host" ? "guest" : "host")?.direction as Dir | undefined;
    if (!shot || !save) continue;
    settled.push({ index: row.event_index, attack: atk, takerId: row.taker_id, shot, save, goal: row.outcome === "goal", resolvedAt: row.resolved_at });
  }
  settled.sort((a, b) => a.index - b.index);
  let pending: PendingPenalty | null = null;
  const idx = plan.nextPending;
  const ev = idx === null ? undefined : sim.events[idx];
  if (idx !== null && ev) {
    const attack = toShoot(attackSideOf(ev));
    // Created lazily, once; the primary key makes concurrent creation a no-op.
    await client.from("mp_live_penalties").upsert(
      { room_id: room, generation, event_index: idx, minute: ev.minute, event_kind: ev.kind, attack_side: attack },
      { onConflict: "room_id,generation,event_index", ignoreDuplicates: true },
    );
    const mine = live.choices.find((x) => x.event_index === idx && x.side === c.side);
    const theirs = live.choices.find((x) => x.event_index === idx && x.side !== c.side);
    pending = {
      index: idx,
      minute: ev.minute,
      attack,
      myChoice: (mine?.direction as Dir | undefined) ?? null,
      myTaker: mine?.taker_id ?? null,
      oppLocked: Boolean(theirs),
    };
  }
  return { me: c.side, oppOnline: c.oppOnline, settled, pending };
}

export const liveMatchStateServer = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object(base).parse(d))
  .handler(async ({ data }) => {
    const client = await admin();
    const c = await roomContext(client, data.room, data.device, data.generation);
    return view(client, c, data.room, data.generation);
  });

export const livePenaltyChooseServer = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({ ...base, event: z.number().int().min(0).max(500), dir: z.enum(["L", "C", "R"]), taker: z.string().min(1).max(80).optional() })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const client = await admin();
    const c = await roomContext(client, data.room, data.device, data.generation);
    const before = await view(client, c, data.room, data.generation);
    const p = before.pending;
    if (!p || p.index !== data.event) return { ...before, rejected: "This penalty is no longer pending." };
    if (p.myChoice) return { ...before, rejected: "Already locked in." };
    const attacking = p.attack === c.side;
    let taker: string | null = null;
    if (attacking) {
      const ids = Object.values(c.squads[c.side]).map((x) => x!.id);
      if (!data.taker || !ids.includes(data.taker)) return { ...before, rejected: "Choose a taker from your XI." };
      taker = data.taker;
    }
    // The primary key rejects a second choice for this penalty and side.
    const { error } = await client.from("mp_live_penalty_choices").insert({
      room_id: data.room,
      generation: data.generation,
      event_index: data.event,
      side: c.side,
      direction: data.dir,
      taker_id: taker,
    });
    if (error) return { ...(await view(client, c, data.room, data.generation)), rejected: "Already locked in." };
    const { choices } = await loadLiveOutcomes(client, data.room, data.generation);
    const shot = choices.find((x) => x.event_index === data.event && x.side === p.attack);
    const save = choices.find((x) => x.event_index === data.event && x.side !== p.attack);
    if (shot?.taker_id && save) {
      // Compare-and-set: only the first resolver writes the outcome.
      await client
        .from("mp_live_penalties")
        .update({
          outcome: isGoal(shot.direction as Dir, save.direction as Dir) ? "goal" : "save",
          taker_id: shot.taker_id,
          resolved_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("room_id", data.room)
        .eq("generation", data.generation)
        .eq("event_index", data.event)
        .is("outcome", null);
    }
    return view(client, c, data.room, data.generation);
  });
