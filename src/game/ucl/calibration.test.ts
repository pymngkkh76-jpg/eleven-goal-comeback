import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { TEAMS } from "../data";
import { SLOTS, availableSlots, draftFeasible, type Squad } from "../engine";
import { fromPerspective, seedFrom, simulateVersus, type OpportunityObservation } from "../versus";
import { UCL_TEAMS, uclStrengthOf } from "./adapter";
import { UCL_OPPORTUNITY_MULTIPLIER } from "./calibration";
import { traitConversion } from "./traits";

function classicXi(offset: number): Squad {
  const squad: Squad = {},
    used = new Set<string>();
  const pool = TEAMS.slice(offset)
    .concat(TEAMS.slice(0, offset))
    .flatMap((t) => t.players);
  for (const slot of SLOTS) {
    const player = pool.find(
      (p) => !used.has(p.name) && p.positions.some((pos) => slot.accepts.includes(pos)),
    );
    if (!player) throw new Error(slot.id);
    squad[slot.id] = player;
    used.add(player.name);
  }
  return squad;
}

describe("measured UCL-only chance creation", () => {
  it("preserves 2,000 complete Classic outputs from the pre-calibration engine", () => {
    const hash = createHash("sha256");
    for (let i = 0; i < 2000; i++) {
      const home = classicXi(i % 32),
        away = classicXi((i + 7) % 32),
        seed = i * 71 + 9;
      const result = simulateVersus(home, away, seed, undefined, {
        uclOpportunityMultiplier: 1.45,
      });
      expect(result).toEqual(simulateVersus(home, away, seed));
      hash.update(JSON.stringify(result));
    }
    expect(hash.digest("hex")).toBe(
      "ed2664f5d1fe949c89b79a6f82d33f8a26d3dd55ffd3cf3156e830255c32db56",
    );
  });

  it("accounts every chance once, excludes shootouts, keeps traits and both perspectives deterministic", () => {
    expect(UCL_OPPORTUNITY_MULTIPLIER).toBe(1.4);
    let state = 0x6eed1234;
    const rnd = () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
    const draft = (): Squad => {
      for (let attempt = 0; attempt < 200; attempt++) {
        const teams = [...UCL_TEAMS];
        for (let i = teams.length - 1; i > 0; i--) {
          const j = Math.floor(rnd() * (i + 1));
          [teams[i], teams[j]] = [teams[j], teams[i]];
        }
        const rounds = teams.slice(0, 11);
        if (!draftFeasible(rounds)) continue;
        const squad: Squad = {},
          used = new Set<string>();
        let failed = false;
        for (let i = 0; i < rounds.length; i++) {
          const options = rounds[i].players.flatMap((p) =>
            availableSlots(p, squad, rounds.slice(i + 1), used).map((slot) => ({ p, slot })),
          );
          const chosen = options[Math.floor(rnd() * options.length)];
          if (!chosen) {
            failed = true;
            break;
          }
          squad[chosen.slot] = chosen.p;
          used.add(chosen.p.name);
        }
        if (!failed) return squad;
      }
      throw new Error("No legal draft");
    };
    let goals = 0,
      drawsZero = 0,
      sixPlus = 0,
      extraTime = 0,
      penalties = 0,
      reds = 0;
    for (let i = 0; i < 2000; i++) {
      const home = draft(),
        away = draft();
      const chem = { home: uclStrengthOf(home).chem, away: uclStrengthOf(away).chem };
      const opportunities: OpportunityObservation[] = [];
      const seed = seedFrom(`calibration-room-${i}:3`);
      const result = simulateVersus(home, away, seed, chem, {
        onOpportunity: (o) => opportunities.push(o),
      });
      expect(result).toEqual(simulateVersus(home, away, seed, chem));
      expect(result).toEqual(
        simulateVersus(home, away, seed, chem, { uclOpportunityMultiplier: 1.4 }),
      );
      expect(seed).not.toBe(seedFrom(`calibration-room-${i}:4`));
      expect(fromPerspective(result, "home").usXg).toBe(fromPerspective(result, "away").themXg);
      expect(fromPerspective(result, "away").usXg).toBe(result.awayXg);
      for (const side of ["home", "away"] as const) {
        const chances = opportunities.filter((o) => o.side === side);
        expect(chances.reduce((sum, o) => sum + o.xg, 0)).toBeCloseTo(
          side === "home" ? result.homeXg : result.awayXg,
          12,
        );
        expect(chances.filter((o) => o.goal).length).toBe(
          side === "home" ? result.home : result.away,
        );
        const scorerGoals = (side === "home" ? result.homeScorers : result.awayScorers).reduce(
          (sum, p) => sum + p.minutes.length,
          0,
        );
        expect(scorerGoals).toBe(side === "home" ? result.home : result.away);
        for (const chance of chances) {
          expect(chance.minute).toBeGreaterThan(0);
          expect(chance.minute).toBeLessThanOrEqual(result.extraTime ? 120 : 90);
          expect(chance.xg).toBe(chance.bigChance ? 0.69 : 0.07);
        }
      }
      const fullTime = result.events.find((e) => e.text === "Full time.");
      if (!fullTime) throw new Error("Missing full time");
      const total = fullTime.home + fullTime.away;
      goals += total;
      drawsZero += Number(total === 0);
      sixPlus += Number(total >= 6);
      extraTime += Number(result.extraTime);
      penalties += Number(Boolean(result.shootout));
      reds += Number(result.events.some((e) => e.kind === "red" || e.kind === "second-yellow"));
    }
    expect(goals / 2000).toBeGreaterThan(2.2);
    expect(goals / 2000).toBeLessThan(2.9);
    expect(drawsZero / 2000).toBeLessThan(0.12);
    expect(sixPlus / 2000).toBeLessThan(0.08);
    expect(extraTime).toBeGreaterThan(0);
    expect(penalties).toBeGreaterThan(0);
    expect(reds).toBeGreaterThan(0);
  }, 120000);

  it("handles missing starting keepers without adding shootout xG or applying a phantom Keeper trait", () => {
    const home: Squad = { ...classicXi(0) },
      away: Squad = { ...classicXi(1) };
    delete home.GK;
    delete away.GK;
    for (let seed = 0; seed < 50; seed++) {
      const observations: OpportunityObservation[] = [];
      const result = simulateVersus(
        home,
        away,
        seed,
        { home: 0, away: 0 },
        { onOpportunity: (o) => observations.push(o) },
      );
      for (const o of observations) {
        expect(o.xg).toBe(o.bigChance ? 0.73 : 0.12);
        expect(o.conversion).toBe(traitConversion(o.xg, null, null));
        expect(o.saved).toBe(false);
      }
      expect(observations.reduce((sum, o) => sum + o.xg, 0)).toBeCloseTo(
        result.homeXg + result.awayXg,
        10,
      );
    }
  });
});
