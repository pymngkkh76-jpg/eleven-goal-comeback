import { describe, expect, it } from "vitest";
import type { MatchEvent, MatchResult } from "./engine";
import { commentary, matchStats, timelineItems } from "./matchStats";

const ev = (kind: string, side: MatchEvent["side"], icon = "", us = 0, them = 0, minute = 10) =>
  ({ minute, kind, icon, side, text: kind, us, them }) as MatchEvent;
const res = (events: MatchEvent[], us: number, them: number, won: boolean) =>
  ({ events, us, them, won, usXg: 1.2, themXg: 0.4, extraTime: false }) as unknown as MatchResult;

describe("match stats", () => {
  const r = res(
    [
      ev("goal", "us", "⚽", 1, 0),
      ev("save", "them", "🧤"), // their keeper saves our shot
      ev("info", "us", "🛡️"),
      ev("info", "them", "↗️"),
      ev("post", "them", "🪵"),
      ev("yellow", "them", "🟨"),
      ev("second-yellow", "them", "🟨🟥"),
      ev("red", "us", "🟥"),
      ev("info", "us", "😬"),
    ],
    1,
    0,
    true,
  );
  it("counts each shot once and genuine saves only", () => {
    const s = matchStats(r);
    expect(s.us.shots).toBe(3);
    expect(s.them.shots).toBe(2);
    expect(s.them.saves).toBe(1);
    expect(s.us.saves).toBe(0);
  });
  it("counts second yellow as a yellow and a red without double counting", () => {
    const s = matchStats(r);
    expect(s.them.yellow).toBe(2);
    expect(s.them.red).toBe(1);
    expect(s.us.red).toBe(1);
  });
  it("hides plain yellows and routine items but keeps dismissals", () => {
    const t = timelineItems(r);
    expect(t.some((i) => i.text === "yellow")).toBe(false);
    expect(t.filter((i) => i.tone === "red").map((i) => i.text)).toEqual([
      "second-yellow (Second yellow)",
      "red (Straight red)",
    ]);
    expect(t.length).toBe(5);
  });
  it("commentary is deterministic, capped and non-repeating", () => {
    const a = commentary(r, { usRating: 84, themRating: 88, messiOnUs: false });
    expect(a).toEqual(commentary(r, { usRating: 84, themRating: 88, messiOnUs: false }));
    expect(a.length).toBeLessThanOrEqual(2);
    expect(new Set(a).size).toBe(a.length);
    expect(a[0]).toContain("Ferguson");
  });
  it("Messi heavy-defeat line needs Messi and a 3+ goal loss", () => {
    const loss = res([], 0, 3, false);
    expect(
      commentary(loss, {
        usRating: 85,
        themRating: 85,
        usPlayers: [{ id: "m", name: "Lionel Messi" }],
      }).join(),
    ).toContain("8-2");
    expect(
      commentary(loss, { usRating: 85, themRating: 85, messiOnUs: false }).join(),
    ).not.toContain("8-2");
  });
});
