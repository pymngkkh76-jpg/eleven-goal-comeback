import { describe, expect, it } from "vitest";
import { UCL_PLAYERS } from "./data";
import { representedCores } from "./primary";
import { uclChemistryFromConnections } from "./chemistry";
import { UCL_TEAMS, UCL_PLAYER_BY_ID, uclTeamCrest } from "./adapter";
import { availableSlots, type Squad } from "../engine";
import { simulateVersus } from "../versus";

const byProfile = (id: string) => UCL_PLAYERS.find((p) => p.careerProfileId === id)!;

describe("UCL correction batch", () => {
  it("candidate crest is the historical round team", () => {
    const t = UCL_PLAYERS.find((p) => p.careerProfileId === "kieran_trippier")!;
    expect(uclTeamCrest(UCL_PLAYER_BY_ID[t.historicalPlayerId])).toContain("tottenham");
  });
  it("cores recalc: Chelsea cluster pulls De Bruyne", () => {
    const xi = ["kevin_de_bruyne", "david_luiz", "thibaut_courtois"].map(byProfile);
    expect(representedCores(xi).get(xi[0].historicalPlayerId)).toBe("chelsea");
    const solo = representedCores([xi[0]]).get(xi[0].historicalPlayerId);
    expect(solo).toBe("manchester_city");
  });
  it("cores: Lewandowski + Hakimi share Dortmund", () => {
    const xi = ["robert_lewandowski", "achraf_hakimi"].map(byProfile);
    const m = representedCores(xi);
    expect(m.get(xi[0].historicalPlayerId)).toBe("borussia_dortmund");
    expect(m.get(xi[1].historicalPlayerId)).toBe("borussia_dortmund");
  });
  it("chemistry anchors unchanged", () => {
    expect([0, 10, 30].map(uclChemistryFromConnections)).toEqual([0, 30, 100]);
  });
  it("multi-position player selectable via any open listed slot", () => {
    const team = UCL_TEAMS[0];
    const multi = UCL_TEAMS.flatMap((t) => t.players).find((p) => p.positions.length > 1)!;
    const fake = { ...team, players: [...team.players] };
    const future = Array.from({ length: 10 }, () => ({
      ...fake,
      players: UCL_TEAMS.flatMap((t) => t.players),
    }));
    expect(availableSlots(multi, {} as Squad, future, new Set()).length).toBeGreaterThan(0);
  });
  it("deterministic richer simulation without goal inflation", () => {
    const pool = UCL_TEAMS.flatMap((t) => t.players);
    const pickXi = (off: number): Squad => {
      const sq: Squad = {};
      const need: [keyof Squad, string[]][] = [
        ["GK", ["GK"]],
        ["LB", ["LB"]],
        ["LCB", ["CB"]],
        ["RCB", ["CB"]],
        ["RB", ["RB"]],
        ["LCM", ["CM", "CAM"]],
        ["CDM", ["CDM"]],
        ["RCM", ["CM", "CAM"]],
        ["LW", ["LW"]],
        ["ST", ["ST"]],
        ["RW", ["RW"]],
      ];
      const used = new Set<string>();
      for (const [slot, ps] of need) {
        const c = pool.filter((p) => !used.has(p.id) && p.positions.some((x) => ps.includes(x)));
        const p = c[(off * 7 + slot.length) % c.length];
        used.add(p.id);
        sq[slot] = p;
      }
      return sq;
    };
    let goals = 0,
      xg = 0,
      zero = 0,
      shots = 0;
    const N = 2000;
    for (let i = 0; i < N; i++) {
      const h = pickXi(i),
        a = pickXi(i + 3);
      const r = simulateVersus(h, a, i * 31 + 7);
      expect(simulateVersus(h, a, i * 31 + 7)).toEqual(r);
      goals += r.home + r.away;
      xg += r.homeXg + r.awayXg;
      zero += (r.homeXg === 0 ? 1 : 0) + (r.awayXg === 0 ? 1 : 0);
      shots += r.events.filter((e) => e.kind !== "yellow" && e.side !== "neutral").length;
    }
    console.log({
      goalsPerSide: goals / N / 2,
      xgPerSide: xg / N / 2,
      zeroXgRate: zero / N / 2,
      eventsPerMatch: shots / N,
    });
    expect(goals / N / 2).toBeLessThan(1.8);
    expect(zero / N / 2).toBeLessThan(0.05);
  });
});
