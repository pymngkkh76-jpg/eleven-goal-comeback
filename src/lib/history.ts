import { supabase } from "@/integrations/supabase/client";

export type HistoryEntry = {
  id: string;
  username: string;
  motm_name: string;
  motm_nation: string;
};

export const USERNAME_RE = /^[A-Za-z0-9_]{3,16}$/;

export function validateUsername(name: string): string | null {
  const v = name.trim();
  if (v.length < 3 || v.length > 16) return "Username must be 3–16 characters.";
  if (!USERNAME_RE.test(v)) return "Letters, numbers and underscores only.";
  return null;
}

export async function fetchHistory(): Promise<HistoryEntry[]> {
  const { data, error } = await supabase
    .from("history_entries")
    .select("id, username, motm_name, motm_nation")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return data ?? [];
}

export async function claimPlace(input: {
  username: string;
  motmName: string;
  motmNation: string;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const err = validateUsername(input.username);
  if (err) return { ok: false, message: err };
  const { error } = await supabase.from("history_entries").insert({
    username: input.username.trim(),
    motm_name: input.motmName.slice(0, 80),
    motm_nation: input.motmNation.slice(0, 60),
  });
  if (error) {
    if (error.code === "23505") return { ok: false, message: "That name is already written into history." };
    return { ok: false, message: "Could not claim your place. Try again." };
  }
  return { ok: true };
}