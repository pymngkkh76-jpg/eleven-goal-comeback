import { supabase } from "@/integrations/supabase/client";
import { recordComebackServer } from "@/lib/legends.functions";

export type Legend = {
  legend_name: string;
  comeback_count: number;
  favourite_player_name: string;
  favourite_player_nation: string;
};

const DEVICE_KEY = "comeback.device_id";
const NAME_KEY = "comeback.legend_name";

export const LEGEND_NAME_RE = /^[A-Za-z0-9_]{3,16}$/;

export function validateLegendName(name: string): string | null {
  const v = name.trim();
  if (v.length < 3 || v.length > 16) return "Legend Name must be 3–16 characters.";
  if (!LEGEND_NAME_RE.test(v)) return "Letters, numbers and underscores only.";
  return null;
}

export function getDeviceId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, id);
    console.info("[Legend identity] Created and persisted device ID", id);
  } else {
    console.info("[Legend identity] Current device ID", id);
  }
  return id;
}

export function initializeLegendIdentity(): string {
  return getDeviceId();
}

export function getLegendName(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(NAME_KEY);
}

export function setLegendName(name: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(NAME_KEY, name);
}

/**
 * Identity lives on the device id, not the cached name. Looking the device up in
 * the record books means a missing/cleared name key can never re-prompt a legend.
 */
export async function fetchLegendByDevice(): Promise<{ name: string; comebacks: number } | null> {
  const deviceId = getDeviceId();
  console.info("[Legend identity] Looking up leaderboard row", { deviceId });
  if (!deviceId) {
    console.warn("[Legend identity] Name prompt reason: no device ID is available");
    return null;
  }
  const { data, error } = await supabase
    .from("legends")
    .select("legend_name, comeback_count")
    .eq("device_id", deviceId)
    .maybeSingle();
  if (error) {
    console.error("[Legend identity] Lookup failed; not treating this as a new player", {
      deviceId,
      code: error.code,
      message: error.message,
    });
    throw error;
  }
  console.info("[Legend identity] Leaderboard row found", Boolean(data));
  if (!data) {
    console.info("[Legend identity] Name prompt reason: this persisted device ID has no leaderboard row", {
      deviceId,
    });
    return null;
  }
  setLegendName(data.legend_name);
  return { name: data.legend_name, comebacks: data.comeback_count };
}

export type RecordResult =
  | { ok: true; legendName: string; comebacks: number }
  | { ok: false; message: string };

export async function recordComeback(input: {
  legendName?: string;
  motmName: string;
  motmNation: string;
}): Promise<RecordResult> {
  let data: unknown;
  try {
    data = await recordComebackServer({
      data: {
        deviceId: getDeviceId(),
        legendName: (input.legendName ?? "").trim(),
        motmName: input.motmName,
        motmNation: input.motmNation,
      },
    });
  } catch (error) {
    console.error("[Legend identity] Comeback record failed", error);
    return { ok: false, message: "Could not reach the record books. Try again." };
  }

  const res = (data ?? {}) as {
    status?: string;
    message?: string;
    legend_name?: string;
    comeback_count?: number;
  };

  if (res.status === "created" || res.status === "updated") {
    const legendName = res.legend_name ?? input.legendName ?? "";
    if (legendName) setLegendName(legendName);
    return { ok: true, legendName, comebacks: res.comeback_count ?? 1 };
  }
  return { ok: false, message: res.message ?? "Could not claim your place. Try again." };
}

export async function fetchLegends(): Promise<Legend[]> {
  const { data, error } = await supabase
    .from("legends")
    .select("legend_name, comeback_count, favourite_player_name, favourite_player_nation")
    .order("comeback_count", { ascending: false })
    // Ties: whoever reached that total first stays ahead.
    .order("updated_at", { ascending: true })
    .limit(200);
  if (error) throw error;
  return data ?? [];
}