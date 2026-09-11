import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listTeams from "./tools/list-teams";
import getTeamSquad from "./tools/get-team-squad";
import searchPlayers from "./tools/search-players";
import gameRules from "./tools/game-rules";
import hallOfLegends from "./tools/hall-of-legends";

const supabaseUrl = (process.env.SUPABASE_URL ?? "https://kuqmzjfklbnxvmxsggzt.supabase.co").replace(
  /\/+$/,
  "",
);

export default defineMcp({
  name: "the-comeback",
  title: "The Comeback",
  version: "0.1.0",
  instructions:
    "Tools for The Comeback, a football draft game where you must overturn a 0-5 aggregate deficit. Use `game_rules` for how it works, `list_teams` and `get_team_squad` to explore the 32-team draft pool, `search_players` to find footballers, and `hall_of_legends` to read the public honour roll of successful comebacks.",
  auth: auth.oauth.issuer({
    issuer: `${supabaseUrl}/auth/v1`,
    acceptedAudiences: "authenticated",
    jwksUri: `${supabaseUrl}/auth/v1/.well-known/jwks.json`,
  }),
  tools: [gameRules, listTeams, getTeamSquad, searchPlayers, hallOfLegends],
});