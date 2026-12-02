# Practice #08 — Task #01 defect log

- Project: `D:\software\pract6\smart-campus` (export of `bolt.new/p/71813744`)
- Baseline branch: `practice-08-defects` (two seeded defects, see below)
- Reference: `baseline/bookingValidation.clean.ts` (untouched logic from Practice #07)
- Runner: `npx vitest run` (Vitest 2.1.9, Node 24, esbuild 0.21.5)

## Runs

| Run | Command | Result |
| --- | --- | --- |
| 1. Practice #07 suite, seeded code | `npx vitest run` | 2 failed \| 15 passed (17) — T01, T08 |
| 2. Suite + T18 | `npx vitest run` | 3 failed \| 15 passed (18) — T01, T08, T18 |
| 3. Archived clean logic | `npx vitest run` | 18 passed (18) |

## D-01 — BUG-A: touching endpoints treated as an overlap

| Field | Value |
| --- | --- |
| Acceptance criterion | AC4: reject overlaps, allow bookings that only touch at endpoints |
| Test | T01 (and T08) |
| Input | `start=660, end=720, currentTime=540, bookings=[{start:600,end:660}]` |
| Expected | `available === true` |
| Actual | `available === false`, reason `Overlaps an existing booking (10:00 AM – 11:00 AM).` |
| Location | `src/utils/bookingValidation.ts:55` |
| Root cause | The predicate uses `start <= b.end && end >= b.start`, so `start === b.end` (T01) and `end === b.start` (T08) are reported as conflicts. |

## D-02 — BUG-B: the function mutates the caller's bookings array

| Field | Value |
| --- | --- |
| Acceptance criterion | AC5: return Available / Unavailable without changing booking data |
| Test | T18 (new; T17 misses it) |
| Input | `start=960, end=1020, bookings=[{720,780},{540,600}]` |
| Expected | `available === true` and the array keeps the order `[720-780, 540-600]` |
| Actual | `available === true`, but the array is reordered to `[540-600, 720-780]` |
| Location | `src/utils/bookingValidation.ts:53` |
| Root cause | `bookings.sort(...)` sorts the argument in place instead of sorting a copy. |

## Coverage gap found in T17

T17 checks AC5 with a single-element array. A one-element array is invariant under
`sort`, so the mutation in D-02 is invisible to T17. T18 repeats the check with two
bookings in descending order, which makes any in-place reorder observable. T18 fails on
the seeded code and passes on `baseline/bookingValidation.clean.ts`, so it targets the
defect and not the test harness.

## Resolution (Task #06)

Applied the reviewed minimal patch (baseline/fix.diff): removed the in-place sort and made the
overlap predicate strict. Result: T01, T08 and T18 pass; full suite 18 passed (18); the module is
now byte-identical to baseline/bookingValidation.clean.ts. No assertion was weakened and no test was
deleted. Task #06 terminal evidence: docs/screenshots/fig7_after_fix.png.
