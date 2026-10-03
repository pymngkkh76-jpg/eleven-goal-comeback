import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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
    const { data: room, error } = await client
      .from("mp_rooms")
      .select("*")
      .eq("id", data.room)
      .or(`host_device.eq.${data.device},guest_device.eq.${data.device}`)
      .maybeSingle();
    if (error) throw new Error("Unable to read room.");
    if (!room) return null;
    const { data: picks, error: picksError } = await client
      .from("mp_picks")
      .select("round, device_id, player_id, slot, created_at")
      .eq("room_id", data.room)
      .order("round", { ascending: true });
    if (picksError) throw new Error("Unable to read draft picks.");
    return { room, picks: picks ?? [] };
  });

export const submitPickServer = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        room: roomId,
        round: z.number().int().min(0).max(10),
        device: deviceId,
        playerId: z.string().min(1).max(80),
        slot,
        shared: z.boolean(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const client = await admin();
    const { data: result, error } = await client.rpc("mp_submit_pick", {
      _room: data.room,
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
    const { data: result, error } = await client.rpc("mp_record_match", {
      _room: data.room,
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
