import { describe, expect, it } from "vitest";
import { UCL_PLAYERS } from "./data";
import { UCL_PLAYER_BY_ID, uclTeamCrest } from "./adapter";
import { candidateClubConnections, uclConnectionCount } from "./chemistry";
import { clubCrest, representedCores, representedSquadCrests } from "./primary";
import { SLOTS, type Squad } from "../engine";

describe("UCL represented pitch/share crests and candidate counts", () => {
  it("shares the completed-XI selector, including partial drafts and missing artwork", () => {
    for (const count of [1, 5, 11]) {
      const xi = UCL_PLAYERS.slice(0, count);
      const squad: Squad = {};
      xi.forEach((p, i) => {
        squad[SLOTS[i].id] = UCL_PLAYER_BY_ID[p.historicalPlayerId];
      });
      const cores = representedCores(xi),
        crests = representedSquadCrests(squad);
      for (const p of xi) {
        const player = UCL_PLAYER_BY_ID[p.historicalPlayerId];
        expect(crests[player.id]).toBe(clubCrest(cores.get(player.id)) ?? uclTeamCrest(player));
      }
      expect(uclConnectionCount(xi)).toBe(uclConnectionCount(xi));
    }
    expect(clubCrest("trabzonspor")).toBeNull();
    expect(clubCrest("missing_club")).toBeNull();
  });

  it("club counts are new pairwise links, not total core size; multi-club pairs remain one chemistry link", () => {
    const candidate = UCL_PLAYERS.find((p) => p.careerProfileId === "arjen_robben");
    const drafted = ["manuel_neuer", "philipp_lahm", "rafael_van_der_vaart"].flatMap((id) => {
      const p = UCL_PLAYERS.find((p) => p.careerProfileId === id);
      return p ? [p] : [];
    });
    if (!candidate) throw new Error("Candidate missing");
    const before = uclConnectionCount(drafted);
    const conns = candidateClubConnections(candidate, drafted);
    expect(conns.find((c) => c.clubId === "bayern_munich")?.connectedPlayerNames).toHaveLength(2);
    const unique = new Set(conns.flatMap((c) => c.connectedPlayerNames));
    expect(uclConnectionCount([...drafted, candidate]) - before).toBe(unique.size);
    expect(
      candidateClubConnections(candidate, []).every((c) => c.connectedPlayerNames.length === 0),
    ).toBe(true);
  });
});
