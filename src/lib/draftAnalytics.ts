/**
 * Draft analytics — balancing/debug only. Never surfaced to players as numbers.
 * Samples are kept locally so Legend Meter thresholds can self-calibrate to the
 * ratings people actually achieve instead of theoretical maximums.
 */

export interface DraftSample {
  rating: number;
  chem: number;
  score: number; // rating + chemistry
  legendary: number;
  exceptional: number;
  verygood: number;
  okayAverage: number;
  at: number;
}

const KEY = "comeback.draftSamples.v1";
const MAX = 400;

function read(): DraftSample[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const arr = raw ? (JSON.parse(raw) as DraftSample[]) : [];
    return Array.isArray(arr) ? arr.filter((s) => typeof s?.score === "number") : [];
  } catch {
    return [];
  }
}

function write(samples: DraftSample[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(samples.slice(-MAX)));
  } catch {
    /* storage full or blocked — analytics are non-essential */
  }
}

const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

export function draftSamples(): DraftSample[] {
  return read();
}

export function draftAnalyticsSummary() {
  const s = read();
  if (!s.length) return null;
  return {
    drafts: s.length,
    avgRating: +avg(s.map((x) => x.rating)).toFixed(2),
    maxRating: Math.max(...s.map((x) => x.rating)),
    avgChem: +avg(s.map((x) => x.chem)).toFixed(2),
    maxChem: Math.max(...s.map((x) => x.chem)),
    avgScore: +avg(s.map((x) => x.score)).toFixed(2),
    maxScore: Math.max(...s.map((x) => x.score)),
    avgLegendary: +avg(s.map((x) => x.legendary)).toFixed(2),
    avgExceptional: +avg(s.map((x) => x.exceptional)).toFixed(2),
    avgVeryGood: +avg(s.map((x) => x.verygood)).toFixed(2),
    avgOkayAverage: +avg(s.map((x) => x.okayAverage)).toFixed(2),
  };
}

export function recordDraft(sample: Omit<DraftSample, "score" | "at">): DraftSample {
  const full: DraftSample = { ...sample, score: sample.rating + sample.chem, at: Date.now() };
  const next = [...read(), full];
  write(next);
  // Balancing telemetry only — intentionally console-side, not player-facing.
  console.info("[draft-analytics]", {
    rating: full.rating,
    chemistry: full.chem,
    legendary: full.legendary,
    exceptional: full.exceptional,
    veryGood: full.verygood,
    okayAverage: full.okayAverage,
    summary: draftAnalyticsSummary(),
  });
  return full;
}

/* ---------- Legend Meter ---------- */

export interface LegendTier {
  index: number;
  label: string;
  emoji: string;
  blurb: string;
  color: string;
}

const TIERS: LegendTier[] = [
  { index: 0, label: "Underdogs", emoji: "🩶", blurb: "A miracle will be needed.", color: "var(--legend-1)" },
  { index: 1, label: "Contenders", emoji: "🟦", blurb: "A good team, but history is still against you.", color: "var(--legend-2)" },
  { index: 2, label: "Believers", emoji: "🟩", blurb: "You have assembled a squad capable of something special.", color: "var(--legend-3)" },
  { index: 3, label: "Destiny Beckons", emoji: "🟨", blurb: "This team has everything needed to challenge history.", color: "var(--legend-4)" },
  { index: 4, label: "History Awaits", emoji: "🟪", blurb: "One of the greatest squads ever assembled. The impossible is within reach.", color: "var(--legend-5)" },
];

const DEFAULT_CUTS = [115, 125, 135, 145];
const MIN_SAMPLES = 25;

const percentile = (sorted: number[], p: number) => {
  const i = Math.min(sorted.length - 1, Math.max(0, Math.round((p / 100) * (sorted.length - 1))));
  return sorted[i];
};

/**
 * Thresholds calibrated on the real distribution of completed drafts once we
 * have enough samples; falls back to the designed defaults before that.
 */
export function legendCutoffs(samples: DraftSample[] = read()): number[] {
  if (samples.length < MIN_SAMPLES) return DEFAULT_CUTS;
  const sorted = samples.map((s) => s.score).sort((a, b) => a - b);
  const raw = [35, 65, 88, 97].map((p) => percentile(sorted, p));
  // blend toward the designed anchors so thresholds move gradually
  const w = Math.min(1, samples.length / 120);
  const blended = raw.map((v, i) => Math.round(v * w + DEFAULT_CUTS[i] * (1 - w)));
  // keep strictly increasing with a sensible minimum gap
  return blended.map((v, i) => (i === 0 ? v : Math.max(v, blended[i - 1] + 4)));
}

export function legendTier(score: number, cuts: number[] = legendCutoffs()): LegendTier {
  let idx = 0;
  for (let i = 0; i < cuts.length; i++) if (score >= cuts[i]) idx = i + 1;
  return TIERS[idx];
}

/** 0..1 fill for the meter, spread evenly across tier bands. */
export function legendFill(score: number, cuts: number[] = legendCutoffs()): number {
  const bounds = [cuts[0] - 25, ...cuts, cuts[3] + 20];
  for (let i = 0; i < bounds.length - 1; i++) {
    if (score < bounds[i + 1]) {
      const within = (score - bounds[i]) / (bounds[i + 1] - bounds[i]);
      return Math.max(0.04, Math.min(1, (i + Math.max(0, within)) / (bounds.length - 1)));
    }
  }
  return 1;
}

export const LEGEND_TIERS = TIERS;
