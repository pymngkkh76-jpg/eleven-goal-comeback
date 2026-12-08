import { getDeviceId } from "@/lib/legends";
import type { SlotId } from "@/game/engine";
import type { Dir, ShootoutView } from "@/game/shootout";
import {
  createRoomServer,
  joinRoomServer,
  readRoomServer,
  startDraftServer,
  submitPickServer,
  rematchServer,
} from "@/lib/multiplayer.functions";
import {
  shootoutChooseServer,
  shootoutStateServer,
  shootoutTakersServer,
} from "@/lib/shootout.functions";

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
  mode: "classic" | "ucl";
  generation: number;
  rematch_requests: number;
  rematch_request_id: string | null;
  rematch_requested_at: string | null;
}

export interface Pick {
  round: number;
  device_id: string;
  player_id: string;
  slot: SlotId;
  created_at: string;
}

const NAME_KEY = "comeback.display_name";
const ACTIVE_ROOM_KEY = "comeback.active_room";

export function rememberActiveRoom(roomId: string) {
  if (typeof window !== "undefined") localStorage.setItem(ACTIVE_ROOM_KEY, roomId);
}

export function getActiveRoomId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACTIVE_ROOM_KEY);
}

export function clearActiveRoom(roomId?: string) {
  if (typeof window === "undefined") return;
  if (!roomId || localStorage.getItem(ACTIVE_ROOM_KEY) === roomId)
    localStorage.removeItem(ACTIVE_ROOM_KEY);
}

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
  return {
    ...room,
    team_ids: Array.isArray(room.team_ids) ? room.team_ids : [],
    mode: room.mode === "ucl" ? "ucl" : "classic",
  };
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
  for (let i = 0; i < 6; i += 1) out += CODE_ALPHABET[(bytes[i] ?? 0) % CODE_ALPHABET.length];
  return out;
}

export async function createRoom(
  name: string,
  mode: "classic" | "ucl" = "classic",
): Promise<{ room?: Room; error?: string }> {
  const failure = "Unable to create room. Please try again.";
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const code = generateRoomCode();
    let res: RpcResult;
    try {
      res = (await createRoomServer({
        data: { device: getDeviceId(), name, code, mode },
      })) as unknown as RpcResult;
    } catch {
      return { error: failure };
    }
    if (res.status === "taken") continue;
    if (res.status !== "ok" || !res.room) return { error: res.message ?? failure };
    return { room: normalize(res.room) };
  }
  return { error: failure };
}

export async function joinRoom(
  code: string,
  name: string,
): Promise<{ room?: Room; error?: string }> {
  let res: RpcResult;
  try {
    res = (await joinRoomServer({
      data: { code, device: getDeviceId(), name },
    })) as unknown as RpcResult;
  } catch {
    return { error: "Could not join the room." };
  }
  if (res.status !== "ok" || !res.room) return { error: res.message ?? "Could not join the room." };
  return { room: normalize(res.room) };
}

export async function startDraft(
  roomId: string,
  teamIds: string[],
): Promise<{ room?: Room; error?: string }> {
  let res: RpcResult;
  try {
    res = (await startDraftServer({
      data: { room: roomId, device: getDeviceId(), teamIds },
    })) as unknown as RpcResult;
  } catch {
    return { error: "Could not start the draft." };
  }
  if (res.status !== "ok" || !res.room)
    return { error: res.message ?? "Could not start the draft." };
  return { room: normalize(res.room) };
}

export async function fetchRoom(roomId: string): Promise<Room | null> {
  const data = await readRoomServer({ data: { room: roomId, device: getDeviceId() } });
  return data?.room ? normalize(data.room as unknown as Room) : null;
}

export async function fetchPicks(roomId: string): Promise<Pick[]> {
  const data = await readRoomServer({ data: { room: roomId, device: getDeviceId() } });
  return (data?.picks ?? []) as unknown as Pick[];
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
  /** Set when this player is the only man who can fill a slot the drafter
   * still needs — he may then be shared with the opponent. */
  shared = false,
  generation = 0,
): Promise<{ taken?: boolean; error?: string }> {
  let res: PickResult;
  try {
    res = (await submitPickServer({
      data: { room: roomId, round, device: deviceId, playerId, slot, shared, generation },
    })) as PickResult;
  } catch {
    return { error: "That pick did not land." };
  }
  if (res.status === "taken") return { taken: true, error: res.message };
  if (res.status !== "ok") return { error: res.message ?? "That pick did not land." };
  return {};
}

export async function fetchSnapshot(roomId: string): Promise<{ room: Room; picks: Pick[] } | null> {
  const snapshot = await readRoomServer({ data: { room: roomId, device: getDeviceId() } });
  return snapshot
    ? { room: normalize(snapshot.room as unknown as Room), picks: snapshot.picks as Pick[] }
    : null;
}

export interface ShootoutReply {
  view: ShootoutView | null;
  oppOnline: boolean;
  rejected?: string;
  error?: string;
}

function shootoutReply(raw: unknown): ShootoutReply {
  const data = raw as {
    view?: ShootoutView;
    oppOnline?: boolean;
    rejected?: string;
  };
  return {
    view: data.view ?? null,
    oppOnline: Boolean(data.oppOnline),
    ...(data.rejected ? { rejected: data.rejected } : {}),
  };
}

const shootoutFailure = (): ShootoutReply => ({
  view: null,
  oppOnline: false,
  error: "Connection interrupted. Your shootout progress is saved; reconnect to continue.",
});

export async function fetchShootout(room: string, generation: number): Promise<ShootoutReply> {
  try {
    return shootoutReply(
      await shootoutStateServer({ data: { room, device: getDeviceId(), generation } }),
    );
  } catch {
    return shootoutFailure();
  }
}

export async function lockShootoutTakers(
  room: string,
  generation: number,
  takers: string[],
): Promise<ShootoutReply> {
  try {
    return shootoutReply(
      await shootoutTakersServer({ data: { room, device: getDeviceId(), generation, takers } }),
    );
  } catch {
    return shootoutFailure();
  }
}

export async function lockShootoutChoice(
  room: string,
  generation: number,
  kick: number,
  dir: Dir,
): Promise<ShootoutReply> {
  try {
    return shootoutReply(
      await shootoutChooseServer({ data: { room, device: getDeviceId(), generation, kick, dir } }),
    );
  } catch {
    return shootoutFailure();
  }
}
export async function rematch(
  room: Room,
  action: "request" | "accept" | "decline" | "leave",
  request = room.rematch_request_id ?? crypto.randomUUID(),
): Promise<{ room?: Room; error?: string }> {
  try {
    const result = (await rematchServer({
      data: { room: room.id, device: getDeviceId(), generation: room.generation, action, request },
    })) as unknown as RpcResult;
    return result.status === "ok" && result.room
      ? { room: normalize(result.room) }
      : { error: result.message ?? "Rematch unavailable." };
  } catch {
    return { error: "Rematch unavailable." };
  }
}

/** Live room + pick updates. Returns an unsubscribe function. */
export function subscribeRoom(roomId: string, onRoom: (room: Room) => void, onPick: () => void) {
  void roomId;
  void onRoom;
  void onPick;
  return () => undefined;
}
