import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

export default defineTool({
  name: "hall_of_legends",
  title: "Hall of Legends",
  description:
    "Read the public honour roll of players who overturned the deficit, newest first, with their Man of the Match.",
  inputSchema: {
    limit: z.number().optional().describe("How many entries to return (default 25, max 200)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit }) => {
    const take = Math.min(Math.max(Math.round(limit ?? 25), 1), 200);
    const supabase = supabaseAnon();
    const { data, error } = await supabase
      .from("history_entries")
      .select("username, motm_name, motm_nation, created_at")
      .order("created_at", { ascending: false })
      .limit(take);
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    const entries = data ?? [];
    return {
      content: [{ type: "text", text: JSON.stringify(entries, null, 2) }],
      structuredContent: { count: entries.length, entries },
    };
  },
});