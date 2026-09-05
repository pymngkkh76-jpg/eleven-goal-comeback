import { supabase } from "@/integrations/supabase/client";
import { getDeviceId } from "@/lib/legends";
import type { SlotId } from "@/game/engine";

export interface Room {
  id: string;
  code: string;
  host_device: string;
  host_name: string;
  guest_device: string | null;
  guest_name: string | null;
  status: string;
  team_ids: string[];
  started_at: string | null;
}

export interface Pick {
  round: number;
  device_id: string;
  player_id: string;
  slot: SlotId;
  created_at: string;
}

const NAME_KEY = "comeback.display_name";

export function getDisplayName(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(NAME_KEY) ?? "";
}

export function setDisplayName(name: string) {
  localStorage.setItem(NAME_KEY, name.trim().slice(0, 16));
}

export function validateDisplayName(name: string): string | null {
  const v = name.trim();
  if (v.length < 2 || v.length > 16) return "Display name must be 2–16 characters.";
  if (!/^[A-Za-z0-9 _-]+$/.test(v)) return "Letters, numbers, spaces, - and _ only.";
  return null;
}

export { getDeviceId };

type RpcResult = { status: string; message?: string; room?: Room };

function normalize(room: Room): Room {
  return { ...room, team_ids: Array.isArray(room.team_ids) ? room.team_ids : [] };
}

const CODE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** 6-character uppercase alphanumeric room code, generated client-side. */
export function generateRoomCode(): string {
  let out = "";
  const bytes = new Uint8Array(6);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 6; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  for (let i = 0; i < 6; i += 1) out += CODE_ALPHABET[bytes[i]! % CODE_ALPHABET.length];
  return out;
}

async function codeExists(code: string): Promise<boolean> {
  const { data, error } = await supabase.from("mp_rooms").select("code").eq("code", code).maybeSingle();
  if (error) return false;
  return Boolean(data);
}

export async function createRoom(name: string): Promise<{ room?: Room; error?: string }> {
  const failure = "Unable to create room. Please try again.";
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const code = generateRoomCode();
    if (await codeExists(code)) continue;

    const { data, error } = await supabase.rpc("mp_create_room", {
      _device: getDeviceId(),
      _name: name.trim(),
      _code: code,
    });
    if (error) return { error: failure };
    const res = data as unknown as RpcResult;
    if (res.status === "taken") continue;
    if (res.status !== "ok" || !res.room) return { error: res.message ?? failure };
    return { room: normalize(res.room) };
  }
  return { error: failure };
}


export async function joinRoom(code: string, name: string): Promise<{ room?: Room; error?: string }> {
  const { data, error } = await supabase.rpc("mp_join_room", {
    _code: code.trim().toUpperCase(),
    _device: getDeviceId(),
    _name: name.trim(),
  });
  if (error) return { error: error.message };
  const res = data as unknown as RpcResult;
  if (res.status !== "ok" || !res.room) return { error: res.message ?? "Could not join the room." };
  return { room: normalize(res.room) };
}

export async function startDraft(
  roomId: string,
  teamIds: string[],
): Promise<{ room?: Room; error?: string }> {
  const { data, error } = await supabase.rpc("mp_start_draft", {
    _room: roomId,
    _device: getDeviceId(),
    _team_ids: teamIds,
  });
  if (error) return { error: error.message };
  const res = data as unknown as RpcResult;
  if (res.status !== "ok" || !res.room) return { error: res.message ?? "Could not start the draft." };
  return { room: normalize(res.room) };
}

export async function fetchRoom(roomId: string): Promise<Room | null> {
  const { data } = await supabase.from("mp_rooms").select("*").eq("id", roomId).maybeSingle();
  return data ? normalize(data as unknown as Room) : null;
}

export async function fetchPicks(roomId: string): Promise<Pick[]> {
  const { data } = await supabase
    .from("mp_picks")
    .select("round, device_id, player_id, slot, created_at")
    .eq("room_id", roomId)
    .order("round", { ascending: true });
  return (data ?? []) as unknown as Pick[];
}

type PickResult = { status: string; message?: string; player_id?: string; slot?: SlotId };

/**
 * Server-authoritative pick. The database reserves the player under a
 * per-round lock, so simultaneous taps can never both win.
 */
export async function submitPick(
  roomId: string,
  round: number,
  deviceId: string,
  playerId: string,
  slot: SlotId,
): Promise<{ taken?: boolean; error?: string }> {
  const { data, error } = await supabase.rpc("mp_submit_pick", {
    _room: roomId,
    _round: round,
    _device: deviceId,
    _player_id: playerId,
    _slot: slot,
  });
  if (error) return { error: error.message };
  const res = data as unknown as PickResult;
  if (res.status === "taken") return { taken: true, error: res.message };
  if (res.status !== "ok") return { error: res.message ?? "That pick did not land." };
  return {};
}

/**
 * Timeout resolution. The server walks the ranked candidate list and assigns
 * the best player still free this round, so the two drafters never collide.
 */
export async function timeoutPick(
  roomId: string,
  round: number,
  deviceId: string,
  candidates: { player_id: string; slot: SlotId }[],
): Promise<{ error?: string }> {
  const { data, error } = await supabase.rpc("mp_timeout_pick", {
    _room: roomId,
    _round: round,
    _device: deviceId,
    _candidates: candidates,
  });
  if (error) return { error: error.message };
  const res = data as unknown as PickResult;
  if (res.status !== "ok") return { error: res.message ?? "Auto pick failed." };
  return {};
}

/** Live room + pick updates. Returns an unsubscribe function. */
export function subscribeRoom(
  roomId: string,
  onRoom: (room: Room) => void,
  onPick: () => void,
) {
  const channel = supabase
    .channel(`mp-room-${roomId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "mp_rooms", filter: `id=eq.${roomId}` },
      (payload) => {
        const row = payload.new as unknown as Room;
        if (row?.id) onRoom(normalize(row));
      },
    )
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "mp_picks", filter: `room_id=eq.${roomId}` },
      () => onPick(),
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}