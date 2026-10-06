import { describe, expect, it } from "vitest";
import { TEAMS, type Player } from "./data";
import { SLOTS, type Squad } from "./engine";
import { fromPerspective, simulateVersus } from "./versus";
import { UCL_TEAMS, uclStrengthOf } from "./ucl/adapter";

function makeSquad(players: Player[]): Squad {
  const used = new Set<string>();
  const squad: Squad = {};
  for (const slot of SLOTS) {
    const p = players.find(
      (p) => !used.has(p.id) && p.positions.some((pos) => slot.accepts.includes(pos)),
    );
    if (!p) throw new Error(`Missing ${slot.id}`);
    squad[slot.id] = p;
    used.add(p.id);
  }
  return squad;
}

describe.each([
  ["Classic", TEAMS],
  ["UCL", UCL_TEAMS],
] as const)("%s opportunity xG", (mode, teams) => {
  const home = makeSquad(teams.flatMap((t) => t.players));
  const away = makeSquad(teams.slice(1).flatMap((t) => t.players));
  const chem =
    mode === "UCL" ? { home: uclStrengthOf(home).chem, away: uclStrengthOf(away).chem } : undefined;

  it("is deterministic, maps both perspectives and credits xG to attackers", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const v = simulateVersus(home, away, seed, chem);
      expect(simulateVersus(home, away, seed, chem)).toEqual(v);
      const h = fromPerspective(v, "home");
      const a = fromPerspective(v, "away");
      expect([h.usXg, h.themXg]).toEqual([v.homeXg, v.awayXg]);
      expect([a.usXg, a.themXg]).toEqual([v.awayXg, v.homeXg]);
      expect(v.homeXg).toBeGreaterThanOrEqual(0);
    }
  });
});
