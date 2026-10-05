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

  it("is deterministic, maps both perspectives, counts misses and excludes shootouts", () => {
    let sawShootout = false;
    let sawMiss = false;
    const opportunityKinds = new Set([
      "goal",
      "pen-goal",
      "free-kick",
      "long-range",
      "save",
      "pen-miss",
      "post",
    ]);
    for (let seed = 0; seed < 100; seed++) {
      const v = simulateVersus(home, away, seed, chem);
      expect(simulateVersus(home, away, seed, chem)).toEqual(v);
      const us = fromPerspective(v, "home"),
        them = fromPerspective(v, "away");
      expect(us.usXg).toBe(them.themXg);
      expect(us.themXg).toBe(them.usXg);
      const attempts = { home: 0, away: 0 };
      for (const e of v.events) {
        if (!opportunityKinds.has(e.kind) || e.side === "neutral") continue;
        const attackingSide =
          e.kind === "save" || e.kind === "pen-miss"
            ? e.side === "home"
              ? "away"
              : "home"
            : e.side;
        attempts[attackingSide]++;
        if (e.kind === "save" || e.kind === "post" || e.kind === "pen-miss") sawMiss = true;
      }
      expect(v.homeXg).toBeCloseTo(attempts.home * 0.69, 10);
      expect(v.awayXg).toBeCloseTo(attempts.away * 0.69, 10);
      if (v.shootout) sawShootout = true;
    }
    expect(sawMiss).toBe(true);
    expect(sawShootout).toBe(true);
  });

  it("uses the existing .73 conversion probability with no opposing GK", () => {
    const noKeeper = { ...away };
    delete noKeeper.GK;
    const v = simulateVersus(home, noKeeper, 19, chem);
    const attempts = v.events.filter(
      (e) =>
        e.side === "home" &&
        ["goal", "pen-goal", "free-kick", "long-range", "post"].includes(e.kind),
    );
    expect(v.homeXg).toBeCloseTo(attempts.length * 0.73, 10);
  });
});
