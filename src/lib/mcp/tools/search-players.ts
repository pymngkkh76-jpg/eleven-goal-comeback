import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { TEAMS } from "@/game/data";

export default defineTool({
  name: "search_players",
  title: "Search players",
  description:
    "Search the draft pool for players by name, nationality, position or minimum rating.",
  inputSchema: {
    name: z.string().trim().optional().describe("Partial player name."),
    nation: z.string().trim().optional().describe("Nationality, e.g. 'Brazil'."),
    position: z.string().trim().optional().describe("Position code: GK, RB, CB, LB, CDM, CM, CAM, RW, LW, ST."),
    minRating: z.number().optional().describe("Minimum overall rating."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ name, nation, position, minRating }) => {
    const all = TEAMS.flatMap((t) =>
      t.players.map((p) => ({
        name: p.name,
        nation: p.nation,
        positions: p.positions,
        rating: p.ovr,
        club: t.club,
        season: t.season,
      })),
    );
    const pos = position?.toUpperCase();
    const players = all
      .filter((p) => !name || p.name.toLowerCase().includes(name.toLowerCase()))
      .filter((p) => !nation || p.nation.toLowerCase() === nation.toLowerCase())
      .filter((p) => !pos || p.positions.includes(pos as never))
      .filter((p) => minRating === undefined || p.rating >= minRating)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 100);
    return {
      content: [{ type: "text", text: JSON.stringify({ count: players.length, players }, null, 2) }],
      structuredContent: { count: players.length, players },
    };
  },
});