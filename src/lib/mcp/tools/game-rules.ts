import { defineTool } from "@lovable.dev/mcp-js";

const RULES = `THE COMEBACK — rules
You trail 0-5 on aggregate going into the second leg.
Draft: 11 rounds. Each round offers players from one iconic club/season; you pick one.
Formation: 4-3-3 Holding — GK, LB, LCB, RCB, RB, LCM, CDM, RCM, LW, ST, RW.
Players may only fill their natural positions and never cross positional groups.
No footballer can be picked twice in the same draft.
Pre-match quality = Team Rating (70%) + Chemistry (30%, shared nationalities only).
Momentum is generated live inside the simulation (goals, saves, cards) and is never shown as a number.
The match runs 90 minutes, then extra time, then penalties if the aggregate is level.
Overturning the deficit is meant to be rare: even an elite XI wins only a small share of nights.
Win, and you can write your name into the Hall of Legends.`;

export default defineTool({
  name: "game_rules",
  title: "Game rules",
  description: "Explain how The Comeback is played: the deficit, the draft, the formation and the odds.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => ({ content: [{ type: "text", text: RULES }] }),
});