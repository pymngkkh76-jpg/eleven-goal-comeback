import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateDraft } from "@/game/engine";
import { generateUclDraft } from "@/game/ucl/adapter";
import type { Tables } from "@/integrations/supabase/types";

const deviceId = z.string().uuid();
const roomId = z.string().uuid();
const displayName = z
  .string()
  .trim()
  .min(2)
  .max(16)
  .regex(/^[A-Za-z0-9 _-]+$/);
const roomCode = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9]{6}$/)
  .transform((value) => value.toUpperCase());
const slot = z.enum(["GK", "LB", "LCB", "RCB", "RB", "LCM", "CDM", "RCM", "LW", "ST", "RW"]);
const permanentName = displayName;
const starName = z.string().trim().min(1).max(80).optional();
const starNation = z.string().trim().min(1).max(60).optional();

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const createRoomServer = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        device: deviceId,
        name: displayName,
        code: roomCode,
        mode: z.enum(["classic", "ucl"]).default("classic"),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const client = await admin();
    const { data: result, error } = await client.rpc("mp_create_room", {
      _device: data.device,
      _name: data.name,
      _code: data.code,
      _mode: data.mode,
    });
    if (error) throw new Error("Unable to create room.");
    return result;
  });

export const joinRoomServer = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z.object({ device: deviceId, name: displayName, code: roomCode }).parse(data),
  )
  .handler(async ({ data }) => {
    const client = await admin();
    const { data: result, error } = await client.rpc("mp_join_room", {
      _code: data.code,
      _device: data.device,
      _name: data.name,
    });
    if (error) throw new Error("Unable to join room.");
    return result;
  });

export const startDraftServer = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        room: roomId,
        device: deviceId,
        teamIds: z.array(z.string().min(1).max(80)).length(11),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const client = await admin();
    const { data: result, error } = await client.rpc("mp_start_draft", {
      _room: data.room,
      _device: data.device,
      _team_ids: data.teamIds,
    });
    if (error) throw new Error("Unable to start draft.");
    return result;
  });

export const readRoomServer = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ room: roomId, device: deviceId }).parse(data))
  .handler(async ({ data }) => {
    const client = await admin();
    const { data: snapshot, error } = await client.rpc("mp_room_snapshot", {
      _room: data.room,
      _device: data.device,
    });
    if (error) throw new Error("Unable to read room.");
    return snapshot as { room: Tables<"mp_rooms">; picks: Tables<"mp_picks">[] } | null;
  });

export const submitPickServer = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        room: roomId,
        round: z.number().int().min(0).max(10),
        generation: z.number().int().min(0),
        device: deviceId,
        playerId: z.string().min(1).max(80),
        slot,
        shared: z.boolean(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const client = await admin();
    const { data: result, error } = await client.rpc("mp_pick_generation", {
      _room: data.room,
      _generation: data.generation,
      _round: data.round,
      _device: data.device,
      _player_id: data.playerId,
      _slot: data.slot,
      _shared: data.shared,
    });
    if (error) throw new Error("Unable to submit pick.");
    return result;
  });

export const registerPlayerServer = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ device: deviceId, name: permanentName }).parse(data))
  .handler(async ({ data }) => {
    const client = await admin();
    const { data: result, error } = await client.rpc("mp_register_player", {
      _device: data.device,
      _name: data.name,
    });
    if (error) throw new Error("Unable to register player.");
    return result;
  });

export const recordMatchServer = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        room: roomId,
        hostDevice: deviceId,
        generation: z.number().int().min(0),
        guestDevice: deviceId,
        hostName: displayName,
        guestName: displayName,
        hostScore: z.number().int().min(0).max(30),
        guestScore: z.number().int().min(0).max(30),
        winner: z.enum(["host", "guest", "draw"]),
        hostStarName: starName,
        hostStarNation: starNation,
        guestStarName: starName,
        guestStarNation: starNation,
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const client = await admin();
    // A drawn match is settled by its interactive shootout: the stored winner wins.
    const { data: shootout } = await client
      .from("mp_shootouts")
      .select("winner")
      .eq("room_id", data.room)
      .eq("generation", data.generation)
      .maybeSingle();
    if (data.hostScore === data.guestScore && !shootout?.winner)
      throw new Error("The drawn match still needs a completed penalty shootout.");
    if (shootout && !shootout.winner) throw new Error("Shootout still in progress.");
    if (shootout?.winner) data.winner = shootout.winner as "host" | "guest";
    const { data: result, error } = await client.rpc("mp_record_generation", {
      _room: data.room,
      _generation: data.generation,
      _host_device: data.hostDevice,
      _guest_device: data.guestDevice,
      _host_name: data.hostName,
      _guest_name: data.guestName,
      _host_score: data.hostScore,
      _guest_score: data.guestScore,
      _winner: data.winner,
      _host_star_name: data.hostStarName,
      _host_star_nation: data.hostStarNation,
      _guest_star_name: data.guestStarName,
      _guest_star_nation: data.guestStarNation,
    });
    if (error) throw new Error("Unable to record match.");
    return result;
  });

export const rematchServer = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        room: roomId,
        device: deviceId,
        generation: z.number().int().min(0),
        action: z.enum(["request", "accept", "decline", "leave"]),
        request: z.string().uuid(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const client = await admin();
    const { data: room } = await client
      .from("mp_rooms")
      .select("mode,host_device,guest_device")
      .eq("id", data.room)
      .maybeSingle();
    if (!room || (room.host_device !== data.device && room.guest_device !== data.device))
      throw new Error("Not in this room.");
    const teams =
      data.action === "accept"
        ? (room.mode === "ucl" ? generateUclDraft() : generateDraft()).map((t) => t.id)
        : [];
    const { data: result, error } = await client.rpc("mp_rematch", {
      _room: data.room,
      _device: data.device,
      _generation: data.generation,
      _action: data.action,
      _request: data.request,
      _teams: teams,
    });
    if (error) throw new Error("Unable to update rematch.");
    return result;
  });
