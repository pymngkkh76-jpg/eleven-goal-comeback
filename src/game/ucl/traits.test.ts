import { describe, expect, it, vi } from "vitest";
import * as traits from "./traits";
import { UCL_PLAYERS, UCL_PROFILE_BY_ID } from "./data";
import { UCL_PLAYER_BY_ID, UCL_TEAMS, uclStrengthOf } from "./adapter";
import {
  UCL_TRAITS,
  traitOf,
  stackedTrait,
  opportunityMultiplier,
  traitConversion,
} from "./traits";
import { SLOTS, type Squad } from "../engine";
import { simulateVersus, fromPerspective } from "../versus";

function player(profile: string) {
  const card = UCL_PLAYERS.find((p) => p.careerProfileId === profile);
  if (!card) throw new Error(profile);
  return UCL_PLAYER_BY_ID[card.historicalPlayerId];
}

describe("canonical one-way UCL traits", () => {
  it("keeps every selected assignment and excludes Thiago Silva", () => {
    const groups = {
      Finisher: {
        cristiano_ronaldo: 25,
        lionel_messi: 25,
        erling_haaland: 20,
        kylian_mbappe: 20,
        thierry_henry: 15,
      },
      Passer: {
        kevin_de_bruyne: 20,
        toni_kroos: 20,
        cesc_fabregas: 20,
        andrea_pirlo: 15,
        paul_scholes: 15,
      },
      Defender: {
        virgil_van_dijk: 20,
        sergio_ramos: 20,
        paolo_maldini: 20,
        rio_ferdinand: 15,
        gerard_pique: 15,
      },
      Keeper: { manuel_neuer: 20, gianluigi_buffon: 20, petr_cech: 15 },
    };
    expect(Object.keys(UCL_TRAITS)).toHaveLength(18);
    for (const [kind, assignments] of Object.entries(groups))
      for (const [id, strength] of Object.entries(assignments)) {
        expect(traitOf(player(id))).toMatchObject({ kind, strength });
      }
    expect(UCL_TRAITS.thiago_silva).toBeUndefined();
    expect(UCL_PROFILE_BY_ID.sadio_mane.europeanTopFlightClubIds).toContain("bayern_munich");
    expect(UCL_TEAMS).toHaveLength(20);
    expect(UCL_PLAYERS).toHaveLength(220);
  });
  it("diminishes stacks 100/50/25/12.5 and caps opportunity effects", () => {
    const squad: Squad = {
      LCM: player("kevin_de_bruyne"),
      RCM: player("toni_kroos"),
      CDM: player("cesc_fabregas"),
      ST: player("andrea_pirlo"),
    };
    expect(stackedTrait(squad, "Passer")).toBe(1 + 0.5 + 0.25 + 0.75 * 0.125);
    expect(opportunityMultiplier(squad, {})).toBe(1.16);
    const defence: Squad = {
      LCB: player("virgil_van_dijk"),
      RCB: player("sergio_ramos"),
      LB: player("paolo_maldini"),
    };
    expect(opportunityMultiplier({}, defence)).toBe(0.78);
    expect(stackedTrait(squad, "Passer", new Set())).toBe(0);
  });
  it("modifies only the selected shooter and available starting keeper", () => {
    expect(traitConversion(0.69, player("cristiano_ronaldo"), null)).toBeCloseTo(0.69 * 1.25);
    expect(traitConversion(0.69, player("toni_kroos"), null)).toBe(0.69);
    expect(traitConversion(0.69, null, player("manuel_neuer"))).toBeCloseTo(0.69 * 0.78);
    expect(traitConversion(0.07, player("thierry_henry"), player("petr_cech"))).toBeCloseTo(
      0.07 * 1.15 * 0.835,
    );
  });
  it("runs 4,000 seeded legal UCL matches with/without traits and exact perspective parity", () => {
    let state = 0x5eed1234;
    const rnd = () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
    const pool = UCL_TEAMS.flatMap((t) => t.players);
    const xi = (): Squad => {
      const squad: Squad = {};
      const used = new Set<string>();
      for (const slot of SLOTS) {
        const candidates = pool.filter(
          (p) => !used.has(p.name) && p.positions.some((pos) => slot.accepts.includes(pos)),
        );
        const p = candidates[Math.floor(rnd() * candidates.length)];
        if (!p) throw new Error(slot.id);
        squad[slot.id] = p;
        used.add(p.name);
      }
      return squad;
    };
    const totals = [0, 0];
    const xg = [0, 0];
    let zero = 0;
    const rating: number[] = [];
    const chem: number[] = [];
    for (let i = 0; i < 2000; i++) {
      const h = xi(),
        a = xi();
      const hs = uclStrengthOf(h),
        as = uclStrengthOf(a);
      rating.push(hs.rating, as.rating);
      chem.push(hs.chem, as.chem);
      const override = { home: hs.chem, away: as.chem };
      const v = simulateVersus(h, a, i + 20000, override);
      expect(simulateVersus(h, a, i + 20000, override)).toEqual(v);
      expect(fromPerspective(v, "away").usXg).toBe(v.awayXg);
      const opportunitySpy = vi.spyOn(traits, "opportunityMultiplier").mockReturnValue(1);
      const conversionSpy = vi.spyOn(traits, "traitConversion").mockImplementation((base) => base);
      const c = simulateVersus(h, a, i + 20000, override);
      opportunitySpy.mockRestore();
      conversionSpy.mockRestore();
      totals[0] += v.home + v.away;
      totals[1] += c.home + c.away;
      xg[0] += v.homeXg + v.awayXg;
      xg[1] += c.homeXg + c.awayXg;
      zero += Number(v.homeXg === 0) + Number(v.awayXg === 0);
    }
    console.log("UCL sample", {
      matches: 4000,
      parityRepeats: 2000,
      goalsPerSide: totals.map((n) => n / 4000),
      xgPerSide: xg.map((n) => n / 4000),
      zeroXg: zero / 4000,
      ratingRange: [Math.min(...rating), Math.max(...rating)],
      chemRange: [Math.min(...chem), Math.max(...chem)],
    });
    expect(totals[0] / 4000).toBeLessThan(1.8);
    expect(zero / 4000).toBeLessThan(0.05);
    expect(Math.max(...chem) - Math.min(...chem)).toBeGreaterThan(40);
  });
});
