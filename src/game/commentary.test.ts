import { describe, expect, it } from "vitest";
import type { MatchEvent, MatchResult } from "./engine";
import { commentary, scorelineQuote } from "./matchStats";
import { COMMENTARY_LIBRARY } from "./commentaryLibrary";

const goal = (side: "us" | "them", playerId?: string) =>
  ({ minute: 30, kind: "goal", icon: "⚽", side, text: "g", us: 0, them: 0, playerId }) as MatchEvent;
const res = (events: MatchEvent[], us: number, them: number) =>
  ({ events, us, them, won: us > them, usXg: 1, themXg: 1, extraTime: false }) as unknown as MatchResult;
const base = { usRating: 85, themRating: 85, messiOnUs: false, seed: "room", generation: 0 };
const CR = { id: "cr7", name: "Cristiano Ronaldo" };
const LM = { id: "lm10", name: "Lionel Messi" };

describe("commentary library", () => {
  it("has ≥10 unique quotes for each of the 25 scorelines with unique ids", () => {
    const ids = new Set(COMMENTARY_LIBRARY.map((e) => e.quote_id));
    expect(ids.size).toBe(COMMENTARY_LIBRARY.length);
    const quotes = new Set(COMMENTARY_LIBRARY.map((e) => e.quote));
    expect(quotes.size).toBe(COMMENTARY_LIBRARY.length);
    for (let u = 0; u <= 4; u++)
      for (let t = 0; t <= 4; t++)
        expect(COMMENTARY_LIBRARY.filter((e) => e.scoreline === `${u}-${t}`).length).toBeGreaterThanOrEqual(10);
  });
  it("scoreline quote matches the exact user-perspective score", () => {
    const q = scorelineQuote(2, 1, "s", 0, null)!;
    expect(q.scoreline).toBe("2-1");
    expect(scorelineQuote(5, 0, "s", 0, null)).toBeNull();
  });
  it("1-0 win always uses the Xavi and Mou line", () => {
    expect(commentary(res([goal("us")], 1, 0), base)).toContain(
      "Xavi and Mou just fell in love with the scoreline.",
    );
  });
  it("Ronaldo noodle line needs a big win AND a Ronaldo goal event", () => {
    const line = "Noodle hair Ronaldo — One chance, Bang.";
    const p = { ...base, usPlayers: [CR] };
    expect(commentary(res([goal("us", "cr7")], 3, 0), p)[0]).toBe(line);
    expect(commentary(res([goal("us", "x")], 3, 0), p)).not.toContain(line);
    expect(commentary(res([goal("us", "cr7")], 2, 0), p)).not.toContain(line);
  });
  it("Piers Morgan line needs Ronaldo in squad and a 3+ loss", () => {
    const line = "Ronaldo is running to Piers Morgan.";
    expect(commentary(res([], 0, 3), { ...base, usPlayers: [CR] })[0]).toBe(line);
    expect(commentary(res([], 0, 3), base)).not.toContain(line);
  });
  it("Ankara Messi on big win; 8-2 flashback preserved on big loss", () => {
    const p = { ...base, usPlayers: [LM] };
    expect(commentary(res([], 3, 0), p)[0]).toBe("Ankara Messi, the defenders are garden gnomes.");
    expect(commentary(res([], 1, 4), p)[0]).toContain("8-2");
  });
  it("Arteta light bulbs on 3+ loss only, never stacked with another special", () => {
    const a = commentary(res([], 0, 3), base);
    expect(a[0]).toContain("Arteta");
    expect(a.length).toBe(2);
    expect(a[1]).not.toContain("Arteta");
    expect(commentary(res([], 0, 2), base).join()).not.toContain("Arteta");
  });
  it("rotates: 10 successive rematches at the same score never repeat", () => {
    const seen = new Set(
      Array.from({ length: 10 }, (_, g) => scorelineQuote(2, 2, "room", g, null)!.quote_id),
    );
    expect(seen.size).toBe(10);
  });
  it("host and joiner derive identical commentary for their own perspective", () => {
    const host = commentary(res([goal("us")], 2, 1), { ...base, seed: "abc", generation: 2 });
    const hostAgain = commentary(res([goal("us")], 2, 1), { ...base, seed: "abc", generation: 2 });
    expect(host).toEqual(hostAgain);
    const joiner = commentary(res([goal("them")], 1, 2), { ...base, seed: "abc", generation: 2 });
    expect(COMMENTARY_LIBRARY.find((e) => e.quote === joiner.at(-1))?.scoreline).toBe("1-2");
  });
});
