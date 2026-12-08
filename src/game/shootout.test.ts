import { describe, expect, it } from "vitest";
import {
  kickerSide,
  other,
  submitChoice,
  takerSlot,
  viewFor,
  winnerOf,
  type Kick,
  type ShootoutState,
} from "./shootout";

const takers = {
  host: Array.from({ length: 5 }, (_, i) => `h${i}`),
  guest: Array.from({ length: 5 }, (_, i) => `g${i}`),
};

const initial = (): ShootoutState => ({
  first: "host",
  takers: { host: [...takers.host], guest: [...takers.guest] },
  kicks: [],
  pending: {},
});

function kick(index: number, goal: boolean): Kick {
  const side = kickerSide(index, "host");
  return {
    index,
    side,
    taker: takers[side][takerSlot(index)] ?? "",
    shot: "L",
    save: goal ? "C" : "L",
    goal,
  };
}

describe("interactive penalty shootout rules", () => {
  it("alternates from the stored first side and cycles the same five takers", () => {
    expect(Array.from({ length: 6 }, (_, index) => kickerSide(index, "guest"))).toEqual([
      "guest",
      "host",
      "guest",
      "host",
      "guest",
      "host",
    ]);
    expect(Array.from({ length: 12 }, (_, index) => takerSlot(index))).toEqual([
      0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 0, 0,
    ]);
  });

  it("ends the regular sequence as soon as the trailing side cannot catch up", () => {
    const firstNine = Array.from({ length: 9 }, (_, index) => kick(index, index % 2 === 0));
    expect(winnerOf(firstNine)).toBe("host");
  });

  it("waits through level five-kick scores and decides sudden death after both kicks", () => {
    const level = Array.from({ length: 10 }, (_, index) => kick(index, true));
    expect(winnerOf(level)).toBeNull();
    expect(winnerOf([...level, kick(10, true)])).toBeNull();
    expect(winnerOf([...level, kick(10, true), kick(11, false)])).toBe("host");
  });

  it("reveals a kick only after both choices are locked and resolves matching directions as saved", () => {
    const hostLocked = submitChoice(initial(), "host", "L", 0);
    expect(hostLocked.ok).toBe(true);
    if (!hostLocked.ok) return;

    const guestView = viewFor(hostLocked.state, "guest");
    expect(guestView.myChoice).toBeNull();
    expect(guestView.oppLocked).toBe(true);
    expect(guestView).not.toHaveProperty("oppChoice");
    expect(guestView.kicks).toHaveLength(0);

    const revealed = submitChoice(hostLocked.state, "guest", "L", 0);
    expect(revealed.ok).toBe(true);
    if (!revealed.ok) return;
    expect(revealed.resolved).toMatchObject({ side: "host", shot: "L", save: "L", goal: false });
    expect(viewFor(revealed.state, "host").score).toEqual({ host: 0, guest: 0 });
  });

  it("rejects duplicate and stale locked directions", () => {
    const hostLocked = submitChoice(initial(), "host", "R", 0);
    expect(hostLocked.ok).toBe(true);
    if (!hostLocked.ok) return;
    expect(submitChoice(hostLocked.state, "host", "C", 0)).toEqual({
      ok: false,
      error: "Already locked in.",
    });
    expect(submitChoice(hostLocked.state, "guest", "C", 1)).toEqual({
      ok: false,
      error: "Stale kick.",
    });
  });

  it("keeps host and joiner results identical and restores only each side's own pending pick", () => {
    const locked = submitChoice(initial(), "guest", "C", 0);
    expect(locked.ok).toBe(true);
    if (!locked.ok) return;
    const restored = JSON.parse(JSON.stringify(locked.state)) as ShootoutState;
    const hostView = viewFor(restored, "host");
    const guestView = viewFor(restored, "guest");
    expect(hostView.score).toEqual(guestView.score);
    expect(hostView.kicks).toEqual(guestView.kicks);
    expect(hostView.myChoice).toBeNull();
    expect(guestView.myChoice).toBe("C");
    expect(hostView.oppLocked).toBe(true);
    expect(guestView.oppLocked).toBe(false);
    expect(other(hostView.me)).toBe(guestView.me);
  });
});