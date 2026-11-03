import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { UCL_TEAMS, uclStrengthOf } from "../src/game/ucl/adapter";
import { availableSlots, draftFeasible, isEssentialFor, type Squad } from "../src/game/engine";
import { simulateVersus, type OpportunityObservation } from "../src/game/versus";
import { traitOf } from "../src/game/ucl/traits";
import type { Team } from "../src/game/data";

let state = 0x20261103;
const rnd = () => {
  state ^= state << 13;
  state ^= state >>> 17;
  state ^= state << 5;
  return (state >>> 0) / 4294967296;
};
const shuffle = <T>(xs: T[]) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const count = (s: Squad) => Object.values(s).filter((p) => p && traitOf(p)).length;
function draft(teams: Team[], style: number, opponent?: Squad): Squad | null {
  const squad: Squad = {},
    used = new Set<string>();
  for (let i = 0; i < teams.length; i++) {
    const future = teams.slice(i + 1),
      current = teams[i];
    const options = current.players.flatMap((p) => {
      if (
        opponent &&
        Object.values(opponent).some((o) => o?.name === p.name) &&
        !isEssentialFor(p, squad, teams.slice(i), used)
      )
        return [];
      return availableSlots(p, squad, future, used).map((slot) => ({ p, slot }));
    });
    if (!options.length) return null;
    const ranked = options
      .map((o) => ({
        ...o,
        value:
          rnd() * 6 +
          (style === 1
            ? (o.p.ovr - 80) * 0.7
            : style === 2
              ? uclStrengthOf({ ...squad, [o.slot]: o.p }).chem * 0.15
              : style === 3
                ? traitOf(o.p)
                  ? 4
                  : 0
                : style === 4 && o.slot === "GK"
                  ? o.p.ovr - 80
                  : 0),
      }))
      .sort((a, b) => b.value - a.value);
    const chosen = ranked[0];
    squad[chosen.slot] = chosen.p;
    used.add(chosen.p.name);
  }
  return squad;
}
const pairs: {
  home: Squad;
  away: Squad;
  hs: ReturnType<typeof uclStrengthOf>;
  as: ReturnType<typeof uclStrengthOf>;
}[] = [];
while (pairs.length < 1500) {
  const teams = shuffle(UCL_TEAMS).slice(0, 11);
  if (!draftFeasible(teams)) continue;
  const home = draft(teams, pairs.length % 5);
  if (!home) continue;
  const away = draft(teams, Math.floor(pairs.length / 5) % 5, home);
  if (!away) continue;
  pairs.push({ home, away, hs: uclStrengthOf(home), as: uclStrengthOf(away) });
}
console.log("sampled 1500 shared-round legal XI pairs");
type Acc = { n: number; sum: Record<string, number>; sq: Record<string, number> };
const acc = (): Acc => ({ n: 0, sum: {}, sq: {} });
const add = (a: Acc, values: Record<string, number>) => {
  a.n++;
  for (const [k, v] of Object.entries(values)) {
    a.sum[k] = (a.sum[k] ?? 0) + v;
    a.sq[k] = (a.sq[k] ?? 0) + v * v;
  }
};
const summary = (a: Acc) =>
  Object.fromEntries(
    Object.entries(a.sum).map(([k, s]) => {
      const mean = s / a.n,
        se = Math.sqrt(Math.max(0, (a.sq[k] - (s * s) / a.n) / (a.n - 1)) / a.n);
      return [k, { mean, ci95: [mean - 1.96 * se, mean + 1.96 * se] }];
    }),
  );
const results: Record<string, unknown> = {},
  baseGoals: number[] = [];
for (const multiplier of [1, 1.2, 1.3, 1.35, 1.4, 1.45]) {
  const total = acc(),
    delta = acc(),
    clusters = acc(),
    deltaClusters = acc(),
    groups: Record<string, Acc> = {},
    scores: Record<string, number> = {};
  let index = 0;
  for (const [i, p] of pairs.entries()) {
    const pairTotal = acc(),
      pairDelta = acc();
    for (let repeat = 0; repeat < 20; repeat++) {
      const opportunities: OpportunityObservation[] = [];
      const r = simulateVersus(
        p.home,
        p.away,
        0x600000 + i * 101 + repeat,
        { home: p.hs.chem, away: p.as.chem },
        { uclOpportunityMultiplier: multiplier, onOpportunity: (o) => opportunities.push(o) },
      );
      const reg = r.events.find((e) => e.minute === 90 && e.text === "Full time.");
      if (!reg) throw Error("No regulation end");
      const shots = opportunities.filter((o) => o.minute <= 90),
        goals = reg.home + reg.away;
      const saved = shots.filter((o) => o.saved).length,
        onTarget = shots.filter((o) => o.goal || o.saved).length;
      const red = r.events.some(
        (e) => e.minute <= 90 && (e.kind === "red" || e.kind === "second-yellow"),
      );
      const difference = p.hs.value - p.as.value;
      const strongHome = difference >= 0,
        strongReg = strongHome ? reg.home : reg.away,
        weakReg = strongHome ? reg.away : reg.home;
      const values = {
        goals,
        goalsPerTeam: goals / 2,
        zeroZero: Number(goals === 0),
        fourPlus: Number(goals >= 4),
        sixPlus: Number(goals >= 6),
        teamFourPlus: (Number(reg.home >= 4) + Number(reg.away >= 4)) / 2,
        xg: shots.reduce((s, o) => s + o.xg, 0),
        shots: shots.length,
        onTarget,
        bigChances: shots.filter((o) => o.bigChance).length,
        bigChanceGoals: shots.filter((o) => o.bigChance && o.goal).length,
        secondaryGoals: shots.filter((o) => !o.bigChance && o.goal).length,
        saves: saved,
        zeroXgTeams:
          (Number(!shots.some((o) => o.side === "home")) +
            Number(!shots.some((o) => o.side === "away"))) /
          2,
        extraTime: Number(r.extraTime),
        shootout: Number(Boolean(r.shootout)),
        extraGoals: r.home + r.away - goals,
        extraXg: opportunities.filter((o) => o.minute > 90).reduce((s, o) => s + o.xg, 0),
        strongWin: Number(strongReg > weakReg),
        strongFinalWin: Number(r.winner === (strongHome ? "home" : "away")),
        draw: Number(strongReg === weakReg),
        goalDiff: strongReg - weakReg,
        red: Number(red),
      };
      add(total, values);
      add(pairTotal, values);
      if (multiplier === 1) baseGoals.push(goals);
      else {
        const change = { pairedRegulationGoalChange: goals - baseGoals[index] };
        add(delta, change);
        add(pairDelta, change);
      }
      index++;
      const keys = [
        `gap:${Math.abs(difference) < 0.08 ? "close" : Math.abs(difference) < 0.2 ? "medium" : "large"}`,
        `chem:${(p.hs.chem + p.as.chem) / 2 < 25 ? "low" : (p.hs.chem + p.as.chem) / 2 < 45 ? "mid" : "high"}`,
        `rating:${(p.hs.rating + p.as.rating) / 2 < 85 ? "low" : "high"}`,
        `traits:${count(p.home) + count(p.away) < 5 ? "few" : "many"}`,
        `keeper:${traitOf(p.home.GK as NonNullable<Squad["GK"]>)?.kind === "Keeper" || traitOf(p.away.GK as NonNullable<Squad["GK"]>)?.kind === "Keeper" ? "eliteTrait" : "ordinary"}`,
        `keeperOVR:${((p.home.GK?.ovr ?? 0) + (p.away.GK?.ovr ?? 0)) / 2 < 85 ? "lower" : "higher"}`,
        `discipline:${red ? "red" : "noRed"}`,
      ];
      for (const k of keys) add(groups[k] ?? (groups[k] = acc()), values);
      if (Math.abs(difference) >= 0.08) {
        const ratingDiff = ((p.hs.rating - p.as.rating) * 0.5081) / 9;
        const chemDiff = ((p.hs.chem - p.as.chem) * 0.4919) / 100;
        const driver = `strengthDriver:${Math.abs(ratingDiff) > Math.abs(chemDiff) ? "rating" : "chemistry"}`;
        add(groups[driver] ?? (groups[driver] = acc()), values);
      }
      const score = `${Math.max(reg.home, reg.away)}-${Math.min(reg.home, reg.away)}`;
      scores[score] = (scores[score] ?? 0) + 1;
    }
    add(
      clusters,
      Object.fromEntries(Object.entries(pairTotal.sum).map(([k, s]) => [k, s / pairTotal.n])),
    );
    if (multiplier !== 1)
      add(
        deltaClusters,
        Object.fromEntries(Object.entries(pairDelta.sum).map(([k, s]) => [k, s / pairDelta.n])),
      );
  }
  results[multiplier] = {
    matches: total.n,
    metrics: summary(clusters),
    conversion: total.sum.goals / total.sum.shots,
    bigChanceConversion: total.sum.bigChanceGoals / total.sum.bigChances,
    secondaryConversion: total.sum.secondaryGoals / (total.sum.shots - total.sum.bigChances),
    pairedDelta: multiplier === 1 ? null : summary(deltaClusters),
    cohorts: Object.fromEntries(
      Object.entries(groups).map(([k, a]) => [k, { matches: a.n, metrics: summary(a) }]),
    ),
    scorelines: Object.fromEntries(
      Object.entries(scores)
        .sort((a, b) => b[1] - a[1])
        .map(([k, n]) => [k, n / total.n]),
    ),
  };
  console.log(
    multiplier,
    JSON.stringify({ metrics: summary(total), conversion: total.sum.goals / total.sum.shots }),
  );
}
const range = (key: "rating" | "chem" | "value") => {
  const x = pairs.flatMap((p) => [p.hs[key], p.as[key]]);
  return [Math.min(...x), Math.max(...x)];
};
mkdirSync("/tmp/ucl-calibration", { recursive: true });
writeFileSync(
  "/tmp/ucl-calibration/results.json",
  JSON.stringify(
    {
      sample: {
        pairs: 1500,
        seedsPerPair: 20,
        matchesPerCandidate: 30000,
        confidenceIntervals:
          "Overall and paired differences cluster by XI pair; cohort intervals conditional on sampled XIs.",
        rating: range("rating"),
        chem: range("chem"),
        strength: range("value"),
        poolHash: createHash("sha256").update(JSON.stringify(UCL_TEAMS)).digest("hex"),
      },
      results,
    },
    null,
    2,
  ),
);
