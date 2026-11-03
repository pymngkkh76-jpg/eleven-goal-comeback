# UCL chance-creation calibration

**Selected: 1.40× on both attacking opportunity-generation Poisson rates, UCL only.** No finishing, trait, strength, chance-type mix, xG accounting, card-rate, draft, data, rematch or persistence changes.

## Method

30,000 matches per setting; 180,000 per benchmark run, repeated after adding clustered uncertainty and diagnostic breakdowns (360,000 total benchmark executions). Same 1,500 frozen-data XI pairs and 20 seeds per pair for all settings. Drafts use 11 distinct shared-round teams, actual availableSlots/future-XI feasibility, unique player names, and opponent essential-player exceptions. Five selection styles vary random, rating, chemistry, traits and goalkeeper emphasis. This is a controlled sample, not a claim about the live player population.

Observed rating [83, 91], chemistry [3, 100], strength [0.19888066666666662, 0.8870888888888889]. Overall 95% intervals cluster by XI pair; cohort intervals are conditional on sampled XIs and should not be interpreted as population causal estimates.

| Chance creation | Regulation goals/match (95% CI) | 0–0 | 4+ total goals | 6+ total goals |
|---|---|---|---|---|
| 1× | 1.780 (1.762–1.799) | 17.00% | 10.75% | 1.10% |
| 1.2× | 2.141 (2.121–2.162) | 12.00% | 17.09% | 2.31% |
| 1.3× | 2.328 (2.306–2.349) | 9.98% | 20.77% | 3.25% |
| 1.35× | 2.415 (2.394–2.437) | 9.06% | 22.55% | 3.81% |
| 1.4× | 2.513 (2.491–2.536) | 8.12% | 24.76% | 4.52% |
| 1.45× | 2.599 (2.575–2.622) | 7.55% | 26.53% | 5.29% |

1.40× is the conservative setting whose full regulation-goal and 0–0 intervals fall inside the provisional targets. 1.35× straddles both limits; 1.45× is acceptable on means but has more 6+ totals (5.29% versus 4.52%, 7.23% versus 6.30% for large strength gaps). No quotas or score clamps were added.

## Before / after (regulation unless noted)

| Metric | Baseline | 1.40× |
|---|---|---|
| Goals/team | 0.8902 | 1.2567 |
| xG/match | 1.8466 | 2.5927 |
| Shots/match | 11.5067 | 16.1215 |
| On-target/match | 6.0950 | 8.5366 |
| Big chances/match | 1.6792 | 2.3616 |
| Saves/match | 4.3145 | 6.0233 |
| Extra-time rate | 0.3195 | 0.2489 |
| Shootout rate | 0.1934 | 0.1258 |
| Extra-time goals, averaged over all matches | 0.1849 | 0.2082 |
| Extra-time xG, averaged over all matches | 0.1945 | 0.2127 |
| Regulation red-card match rate | 0.0404 | 0.0397 |

Paired regulation goal increase: 0.733 (95% CI 0.712–0.753).

Overall conversion 15.47% → 15.59%; main opportunities 66.31% → 66.88%; secondary shots 6.79% → 6.79%. Main base xG remains 0.69 (0.73 without GK); secondary remains 0.07 (0.12 without GK). Main/secondary mix stays approximately 14.6%/85.4%. Finisher/Keeper conversion modifiers remain separate from logged pre-modifier xG. On-target here means simulator goals + saves; big chances means the existing main opportunity class, not external shot-model classification.

## Regulation scoreline frequencies (orientation-normalized)

| Score | Baseline | 1.40× |
|---|---|---|
| 0-0 | 17.00% | 8.12% |
| 1-0 | 30.20% | 20.96% |
| 1-1 | 12.46% | 11.74% |
| 2-0 | 13.93% | 13.65% |
| 2-1 | 10.77% | 14.38% |
| 2-2 | 2.31% | 4.23% |
| 3-0 | 4.89% | 6.38% |
| 3-1 | 3.48% | 6.61% |
| 3-2 | 1.32% | 3.73% |
| 4-0 | 1.33% | 2.45% |

## Fairness and cohorts

| Cohort | Matches | Baseline regulation goals | After | Stronger final win: before → after |
|---|---|---|---|---|
| gap:close | 12540 | 1.731 | 2.448 | 53.0% → 53.7% |
| gap:medium | 13060 | 1.777 | 2.505 | 63.0% → 65.3% |
| gap:large | 4400 | 1.932 | 2.725 | 73.2% → 76.9% |
| chem:low | 9600 | 1.761 | 2.467 | 60.0% → 61.5% |
| chem:mid | 19120 | 1.790 | 2.530 | 60.4% → 62.5% |
| chem:high | 1280 | 1.774 | 2.605 | 61.7% → 62.3% |
| traits:few | 19340 | 1.825 | 2.568 | 60.5% → 62.4% |
| traits:many | 10660 | 1.700 | 2.415 | 59.9% → 61.8% |
| keeper:eliteTrait | 18180 | 1.703 | 2.417 | 60.5% → 62.7% |
| keeper:ordinary | 11820 | 1.899 | 2.662 | 60.2% → 61.3% |
| keeperOVR:lower | 580 | 1.850 | 2.640 | 55.5% → 61.0% |
| keeperOVR:higher | 29420 | 1.779 | 2.511 | 60.4% → 62.2% |
| strengthDriver:rating | 11380 | 1.821 | 2.544 | 67.0% → 70.1% |
| strengthDriver:chemistry | 6080 | 1.807 | 2.590 | 62.9% → 64.7% |
| discipline:red | 1191 | 1.766 | 2.501 | 61.4% → 61.0% |
| discipline:noRed | 28809 | 1.781 | 2.514 | 60.3% → 62.2% |

Strength gaps: close <0.08, medium 0.08–0.20, large ≥0.20 in normalized value. Stronger-team advantage increases directionally with gap while upsets remain. Rating- and chemistry-driven advantages both remain directional; unchanged strength formula prevents new chemistry weighting. Raw cohort comparisons are confounded by composition, not proof of individual causal effects. Keeper trait teams still concede/produce lower combined match goals; existing keeper OVR is only represented through current team strength, not a newly invented individual keeper factor. Lower-OVR cohort is small (580 matches).

Red-card generation formula is unchanged; realized red-card incidence can vary across candidates because increased opportunities alter subsequent seeded random-stream positions. Dismissal affects later-period manpower/trait availability exactly as before. ET uses the same selected attacking rates for 30 minutes only after a regulation draw. Shootout goals remain separate and never add xG.

## Validation

- Complete suite: 23 tests across 7 files pass, including trait assignments/caps, frozen chemistry, pitch/share core logic, rematch client guards, perspective parity, scorer/opportunity/xG accounting, missing-GK handling, ET/shootouts/red-card coverage.
- 2,000 Classic full results are byte-identical to the saved pre-edit simulator; retained SHA-256 regression test.
- 2,000 UCL baseline-setting full results also match the saved pre-edit simulator exactly: diagnostics add no RNG draws.
- Independent 2,000 legal UCL draft-pair regression sample passes broad scoring guardrails and exact deterministic repeat/perspective checks.
- Existing 4,000 trait/control matches + 2,000 parity repeats pass.
- Automatic preview build reports build OK; manual production build/typecheck intentionally not run because this environment manages those checks. Production Worker runtime and two-player browser/rematch/history persistence were not exercised in this task; those paths were not modified.
- No deployment/publishing.

## Changed files

`src/game/versus.ts`, `src/game/ucl/calibration.ts`, `src/game/ucl/calibration.test.ts`, `scripts/calibrate-ucl.ts`, `docs/ucl-scoring-calibration.md`, `AGENTS.md`, `roadmap.md`.

Reproduce benchmark: `bun scripts/calibrate-ucl.ts`; detailed metrics saved under `/tmp/ucl-calibration/results.json`.
