import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

export default defineTool({
  name: "hall_of_legends",
  title: "Hall of Legends",
  description:
    "Read the public honour roll of legends who overturned the deficit, with their total comeback count and favourite (most frequent) Man of the Match.",
  inputSchema: {
    limit: z.number().optional().describe("How many entries to return (default 25, max 200)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit }) => {
    const take = Math.min(Math.max(Math.round(limit ?? 25), 1), 200);
    const supabase = supabaseAnon();
    const { data, error } = await supabase
      .from("legends")
      .select("legend_name, comeback_count, favourite_player_name, favourite_player_nation")
      .order("comeback_count", { ascending: false })
      .order("updated_at", { ascending: true })
      .limit(take);
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    const entries = data ?? [];
    return {
      content: [{ type: "text", text: JSON.stringify(entries, null, 2) }],
      structuredContent: { count: entries.length, entries },
    };
  },
});