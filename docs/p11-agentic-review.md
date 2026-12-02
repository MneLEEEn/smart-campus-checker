# Agentic code review — Practice #11

Reviewer: the Bolt agent, run read-only with PROMPT 2 (diff + README/AGENTS.md + AC1–AC5).
No file was edited during the review ("No files were edited." in the transcript).

## Evidence the reviewer produced

```
✓ src/utils/bookingValidation.test.ts (17 tests)
✓ src/utils/explainAvailability.test.ts (18 tests)
Test Files  2 passed (2)
     Tests  35 passed (35)
> tsc --noEmit -p tsconfig.app.json   (exit 0)
```

After the repairs the same command reported 38 passed (21 in the explainer suite).

## Findings

| # | Finding | Severity | Status | Evidence | Verification | Decision |
|---|---|---|---|---|---|---|
| 3 | The validator matches reason strings instead of a machine code, so a wording change silently breaks the mapping | Medium | **Plausible — unverified** | "mechanism confirmed by reading; the failure scenario needs a future edit to materialize" | add a test asserting every emitted reason string matches a pattern | deferred |
| 4 | `handleExplain` has no cancellation for superseded requests: a slow first click can overwrite the result of a faster second one | Low | **Confirmed** | `src/components/BookingChecker.tsx` — the first `async` call still writes `setExplanation` when it lands | not runnable against the mock (single tick) | **fixed** |
| 5 | `withTimeout` rejects on timeout but the losing adapter promise keeps running and its rejection is discarded | Low | **Plausible — unverified** | "confirmed by inspection that no guard exists"; harmless with the mock, a real footgun with a server adapter | would need a rejecting slow adapter to reproduce | deferred |
| 6 | `deriveReasonCode` is called with a fabricated result (`result ?? { available: false, reasons: [] }`) | Low | **Confirmed** | `src/components/BookingChecker.tsx:61` — passes a synthetic result when `result` is null | read both call sites | **fixed** |
| 7 | Pattern budget: the change adds exactly one pattern (pluggable adapter + structured input), inside the "at most two justified patterns" rule | Info | **Confirmed** | additive edits only, no file restructured | code review | accepted |
| — | AC5 labelling: panel labelled "Generated explanation", confirmed-result note, fallback note amber and separate | — | **Clean check, no finding** | React renders text as a child node, no `dangerouslySetInnerHTML` | inspection | — |
| — | Security: no `eval`, no `innerHTML`, no secrets, no network calls, no personal data | — | **Clean check, no finding** | grep over the changed files | inspection | — |

The review also proposed two quick actions in its summary: "Fix time regex" and "Add reason code test".
Both target finding #3 (reason-string coupling) and were deliberately **not** applied in this round,
because a wording-independent mapping is a design change, not a minimal patch.

## Repairs applied (Task #07)

**R1 — guard the reason-code call (finding #6).** `deriveReasonCode` now runs only when a real result
exists; no fabricated `{ available: false, reasons: [] }` object is passed. Why: a synthetic result
makes the panel explain a decision the checker never made.

**R2 — ignore superseded responses (finding #4).** `handleExplain` keeps a request counter and drops
a response whose id is no longer the latest. Why: with a real server adapter a slow first answer
could overwrite a fresh one.

## Verification after the repairs

| Check | Before repairs | After repairs |
|---|---|---|
| Explainer tests | 18 | **21** (three regression tests added) |
| Booking tests | 17 | 17 |
| Total in Bolt | 35 passed | **38 passed** |
| Type check | exit 0 | exit 0 |
| Live site | feature present | rebuilt and republished, new bundle hash |

## Comparison with my manual inspection

Two things I checked by hand that the reviewer did not list:

1. **Source badge missing.** The contract asked for a small badge showing where the text came from
   (mock / model / fallback). The deployed panel shows the label and the confirmation note but no
   source badge. → recorded as an open gap, not a blocker for the demonstration.
2. **Input validation is invisible.** The reviewer confirmed the module rejects empty or malformed
   input, but the UI never lets a user reach that path (the room comes from a select and the times
   from time inputs), so AC3 is proven by tests, not by a user scenario.

Both observations agree with the review's "clean" verdict on AC5 for labelling, and add detail the
review could not see because it only inspected the code.
