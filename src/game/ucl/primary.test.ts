import { describe, expect, it } from "vitest";
import { UCL_CAREER_PROFILES, UCL_CLUB_BY_ID, UCL_PLAYERS, UCL_PROFILE_BY_ID } from "./data";
import { uclChemistryFromConnections } from "./chemistry";
import { UCL_PRIMARY_CLUB, clubCrest, representedCores } from "./primary";

describe("UCL primary clubs", () => {
  it("maps all 208 profiles to an eligible known club", () => {
    expect(Object.keys(UCL_PRIMARY_CLUB)).toHaveLength(208);
    expect(UCL_CAREER_PROFILES).toHaveLength(208);
    for (const [pid, club] of Object.entries(UCL_PRIMARY_CLUB)) {
      expect(UCL_CLUB_BY_ID[club], club).toBeTruthy();
      expect(UCL_PROFILE_BY_ID[pid]?.europeanTopFlightClubIds, pid).toContain(club);
    }
  });
  it("applies career deltas and excludes Pogba Monaco", () => {
    const has = (p: string, c: string) => UCL_PROFILE_BY_ID[p].europeanTopFlightClubIds.includes(c);
    expect(has("bernardo_silva", "real_madrid")).toBe(true);
    expect(has("rodri", "barcelona")).toBe(true);
    expect(has("nathan_ake", "fenerbahce")).toBe(true);
    expect(has("andrew_robertson", "tottenham_hotspur")).toBe(true);
    expect(has("mohamed_salah", "trabzonspor")).toBe(true);
    expect(has("alvaro_morata", "galatasaray") && has("alvaro_morata", "como")).toBe(true);
    expect(has("paul_pogba", "monaco")).toBe(false);
    expect(clubCrest("trabzonspor")).toBeNull();
  });
  it("keeps frozen chemistry anchors", () => {
    expect([0, 5, 10, 15, 20, 25, 28, 30, 40].map(uclChemistryFromConnections)).toEqual([
      0, 15, 30, 45, 60, 80, 90, 100, 100,
    ]);
  });
  it("represented core picks an eligible club for every player", () => {
    const xi = UCL_PLAYERS.slice(0, 11);
    const m = representedCores(xi);
    for (const p of xi)
      expect(UCL_PROFILE_BY_ID[p.careerProfileId].europeanTopFlightClubIds).toContain(
        m.get(p.historicalPlayerId),
      );
  });
});
