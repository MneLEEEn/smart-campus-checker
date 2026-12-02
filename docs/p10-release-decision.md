# Release decision — Practice #10

Project: Smart Campus Room Availability Checker
Date: 11.11.2026 · Decision owner: Akhmetshiev Arman

## Decision: **CONDITIONAL GO**

The application can be handed over, **with the four conditions below**. It is not an unqualified
GO because two risks above the release threshold are still open (R-04 privacy, R-05 unused
dependency), and it is not a NO-GO because every critical check runs green and the two most
serious risks (R-01, R-02) are mitigated with evidence.

## Evidence behind the decision

| Check | Command | Result |
|---|---|---|
| Type check | `npm run typecheck` | exit 0 |
| Automated tests | `npm run test` | 45 passed / 45 (5 files) — 42 before this practice, +3 for R-01 |
| Lint | `npm run lint` | 0 errors, 1 warning (fast-refresh in `RoomCard.tsx`) |
| Production build | `npm run build` | 173.3 kB bundle, built in ~2.4 s |
| Manual UI check | desktop and narrow width | availability banner, filters and empty state behave as before |
| Combined gate | `npm run verify` | exit 0 (`docs/p10-verify.txt`) |

## Conditions of release

1. **R-04 (privacy)** — crop or blur the `C:\Users\…` path band in every screenshot before the
   evidence folder leaves the machine, or replace those screenshots with retaken ones.
2. **R-05 (dependency)** — remove the unused `@supabase/supabase-js` dependency in a separate,
   reviewed change; re-run `npm run verify`.
3. **R-03 (process)** — keep the updated `AGENTS.md`; any agent change must quote the command it
   ran. Without this the playbook regresses to the stale version.
4. **R-02 (durability)** — `npm run verify` must be the gate for every future change until a CI
   workflow exists.

## Residual risk after mitigation

| ID | Before | After | Why it is lower |
|----|--------|-------|-----------------|
| R-01 room identity | 6 (L2 × I3) | **2** (L1 × I2) | a mismatch can no longer produce a silent decision; it returns an explicit “room data does not match” reason |
| R-02 lint failure | 6 (L3 × I2) | **2** (L1 × I2) | the error is gone and one documented command runs typecheck + tests + lint |
| R-03 stale playbook | 6 (L3 × I2) | **3** (L2 × I1) | playbook now matches the tree; still unprotected without CI |
| R-04 screenshots | 4 | **4** | mitigated by process, not by code; depends on the person preparing the archive |
| R-05 unused dependency | 4 | **4** | scheduled as a separate change |
| R-06 default clock | 4 | **4** | unchanged, documented as a known limitation |
| R-07 no formatter | 2 | **2** | unchanged |

## What is explicitly not covered

- No end-to-end browser test (Playwright/Cypress); the UI test runs in jsdom and does not verify
  layout or real viewport behaviour.
- No CI pipeline, so nothing re-runs these checks automatically after today.
- Data is in-memory and fictional; there is no persistence, so a real deployment would need a data
  layer and its own review.
- `npm run build` writes `dist/`; the artifacts in the repository are not signed or versioned.

## Sign-off

Release is approved **as a course prototype**, conditional on items 1–4. A production release
would require the CI gate (Level 3 readiness) and the dependency cleanup first.
