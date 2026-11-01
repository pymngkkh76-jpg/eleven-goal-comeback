import { supabase } from "@/integrations/supabase/client";
import { getDeviceId } from "@/lib/legends";
import type { Player } from "@/game/data";
import type { Contribution, Squad } from "@/game/engine";
import { recordMatchServer, registerPlayerServer } from "@/lib/multiplayer.functions";

export interface RivalPlayer {
  id: string;
  device_id: string;
  permanent_name: string;
  wins: number;
  losses: number;
  draws: number;
  games: number;
  current_streak: number;
  best_streak: number;
  fav_player_name: string | null;
  fav_player_nation: string | null;
}

export interface RivalMatch {
  room_id: string;
  host_player: string;
  guest_player: string;
  host_name: string;
  guest_name: string;
  host_score: number;
  guest_score: number;
  winner_player: string | null;
  created_at: string;
}

export interface RivalFriend {
  player: RivalPlayer;
  played: number;
  won: number;
  lost: number;
  lastResult: "won" | "lost" | "drew";
  lastScore: string;
  lastAt: string;
}

/** Minimum multiplayer games before a player enters the ranked board. */
export const RANKED_MIN_GAMES = 10;

const PERMANENT_KEY = "comeback.mp_permanent_name";

export function getPermanentName(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(PERMANENT_KEY) ?? "";
}

function cachePermanentName(name: string) {
  localStorage.setItem(PERMANENT_KEY, name);
}

export function validatePermanentName(name: string): string | null {
  const v = name.trim();
  if (v.length < 2 || v.length > 16) return "Your name must be 2–16 characters.";
  if (!/^[A-Za-z0-9 _-]+$/.test(v)) return "Letters, numbers, spaces, - and _ only.";
  return null;
}

/** Register (once) or read back the permanent identity for this device. */
export async function registerPlayer(
  name: string,
): Promise<{ player?: RivalPlayer; taken?: boolean; error?: string }> {
  let res: { status: string; message?: string; player?: RivalPlayer };
  try {
    res = (await registerPlayerServer({
      data: { device: getDeviceId(), name },
    })) as unknown as typeof res;
  } catch {
    return { error: "Could not save your name. Please try again." };
  }
  if (res.status === "taken") return { taken: true, error: res.message };
  if (res.status !== "ok" || !res.player)
    return { error: res.message ?? "Could not save your name." };
  cachePermanentName(res.player.permanent_name);
  return { player: res.player };
}

export async function fetchMyPlayer(): Promise<RivalPlayer | null> {
  const { data } = await supabase
    .from("mp_players")
    .select("*")
    .eq("device_id", getDeviceId())
    .maybeSingle();
  const row = (data ?? null) as RivalPlayer | null;
  if (row) cachePermanentName(row.permanent_name);
  return row;
}

export async function fetchRankings(): Promise<RivalPlayer[]> {
  const { data } = await supabase
    .from("mp_players")
    .select("*")
    .gte("games", RANKED_MIN_GAMES)
    .order("wins", { ascending: false })
    .order("games", { ascending: true })
    .order("best_streak", { ascending: false })
    .limit(50);
  return (data ?? []) as unknown as RivalPlayer[];
}

/** Every rival this player has faced, with the head-to-head record. */
export async function fetchFriends(me: RivalPlayer): Promise<RivalFriend[]> {
  const { data: matches } = await supabase
    .from("mp_matches")
    .select("*")
    .or(`host_player.eq.${me.id},guest_player.eq.${me.id}`)
    .order("created_at", { ascending: false })
    .limit(400);

  const rows = (matches ?? []) as unknown as RivalMatch[];
  const ids = new Set<string>();
  rows.forEach((m) => ids.add(m.host_player === me.id ? m.guest_player : m.host_player));
  if (ids.size === 0) return [];

  const { data: people } = await supabase
    .from("mp_players")
    .select("*")
    .in("id", [...ids]);
  const byId = new Map(((people ?? []) as unknown as RivalPlayer[]).map((p) => [p.id, p]));

  const map = new Map<string, RivalFriend>();
  for (const m of rows) {
    const iAmHost = m.host_player === me.id;
    const otherId = iAmHost ? m.guest_player : m.host_player;
    const other = byId.get(otherId);
    if (!other) continue;
    const outcome: RivalFriend["lastResult"] =
      m.winner_player === null ? "drew" : m.winner_player === me.id ? "won" : "lost";
    const mine = iAmHost ? m.host_score : m.guest_score;
    const theirs = iAmHost ? m.guest_score : m.host_score;

    const existing = map.get(otherId);
    if (existing) {
      existing.played += 1;
      if (outcome === "won") existing.won += 1;
      if (outcome === "lost") existing.lost += 1;
    } else {
      map.set(otherId, {
        player: other,
        played: 1,
        won: outcome === "won" ? 1 : 0,
        lost: outcome === "lost" ? 1 : 0,
        lastResult: outcome,
        lastScore: `${mine}–${theirs}`,
        lastAt: m.created_at,
      });
    }
  }
  return [...map.values()].sort((a, b) => b.played - a.played);
}

export async function fetchMyMatches(me: RivalPlayer): Promise<RivalMatch[]> {
  const { data } = await supabase
    .from("mp_matches")
    .select("*")
    .or(`host_player.eq.${me.id},guest_player.eq.${me.id}`)
    .order("created_at", { ascending: false })
    .limit(400);
  return (data ?? []) as unknown as RivalMatch[];
}

/** The standout man in a squad for this match — used for Fav Player. */
export function starOf(squad: Squad, contributions: Record<string, Contribution>): Player | null {
  const players = Object.values(squad) as Player[];
  let best: Player | null = null;
  let bestScore = -1;
  for (const p of players) {
    const c = contributions[p.id];
    if (!c) continue;
    const score = c.goals * 3 + c.assists * 2 + c.saves * 0.4 + p.ovr / 100;
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}

export async function recordMatch(input: {
  roomId: string;
  generation: number;
  hostDevice: string;
  guestDevice: string;
  hostName: string;
  guestName: string;
  hostScore: number;
  guestScore: number;
  winner: "host" | "guest" | "draw";
  hostStar?: Player | null;
  guestStar?: Player | null;
}): Promise<{ error?: string }> {
  let res: { status: string; message?: string };
  try {
    res = (await recordMatchServer({
      data: {
        room: input.roomId,
        generation: input.generation,
        hostDevice: input.hostDevice,
        guestDevice: input.guestDevice,
        hostName: input.hostName,
        guestName: input.guestName,
        hostScore: input.hostScore,
        guestScore: input.guestScore,
        winner: input.winner,
        hostStarName: input.hostStar?.name,
        hostStarNation: input.hostStar?.nation,
        guestStarName: input.guestStar?.name,
        guestStarNation: input.guestStar?.nation,
      },
    })) as unknown as typeof res;
  } catch {
    return { error: "Could not record the match." };
  }
  if (res.status !== "ok") return { error: res.message ?? "Could not record the match." };
  return {};
}
