import { defineTool } from "@lovable.dev/mcp-js";
import { TEAMS } from "@/game/data";

export default defineTool({
  name: "list_teams",
  title: "List teams",
  description:
    "List every iconic club/season in The Comeback draft pool with squad size and average rating.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const teams = TEAMS.map((t) => ({
      club: t.club,
      season: t.season,
      squadSize: t.players.length,
      averageRating:
        Math.round((t.players.reduce((s, p) => s + p.ovr, 0) / t.players.length) * 10) / 10,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(teams, null, 2) }],
      structuredContent: { teams },
    };
  },
});