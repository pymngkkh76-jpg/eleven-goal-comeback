import { supabase } from "@/integrations/supabase/client";

export type Legend = {
  legend_name: string;
  comeback_count: number;
  latest_motm_name: string;
  latest_motm_nation: string;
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
  }
  return id;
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
  if (!deviceId) return null;
  const { data, error } = await supabase
    .from("legends")
    .select("legend_name, comeback_count")
    .eq("device_id", deviceId)
    .maybeSingle();
  if (error || !data) return null;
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
  const { data, error } = await supabase.rpc("record_comeback", {
    _device_id: getDeviceId(),
    _legend_name: (input.legendName ?? "").trim(),
    _motm_name: input.motmName,
    _motm_nation: input.motmNation,
  });

  if (error) return { ok: false, message: "Could not reach the record books. Try again." };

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
    .select("legend_name, comeback_count, latest_motm_name, latest_motm_nation")
    .order("comeback_count", { ascending: false })
    // Ties: whoever reached that total first stays ahead.
    .order("updated_at", { ascending: true })
    .limit(200);
  if (error) throw error;
  return data ?? [];
}