import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { TEAMS } from "@/game/data";

export default defineTool({
  name: "get_team_squad",
  title: "Get team squad",
  description:
    "Get the full squad (players, nationalities, positions, ratings) for one club, optionally narrowed by season.",
  inputSchema: {
    club: z.string().trim().min(2).describe("Club name, e.g. 'Barcelona'. Case-insensitive."),
    season: z.string().trim().optional().describe("Season, e.g. '24/25'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ club, season }) => {
    const q = club.toLowerCase();
    const matches = TEAMS.filter(
      (t) =>
        t.club.toLowerCase().includes(q) &&
        (!season || t.season.toLowerCase() === season.toLowerCase()),
    );
    if (matches.length === 0) throw new ToolError(`No team matched "${club}"${season ? ` (${season})` : ""}.`);
    const squads = matches.map((t) => ({
      club: t.club,
      season: t.season,
      players: t.players.map((p) => ({
        name: p.name,
        nation: p.nation,
        positions: p.positions,
        rating: p.ovr,
      })),
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(squads, null, 2) }],
      structuredContent: { squads },
    };
  },
});