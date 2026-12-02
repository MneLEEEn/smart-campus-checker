# Assignment #06 - agentic code review log

Reviewer: DeepSeek coding assistant, read-only pass over the code-based implementation, 30.11.2026.
The assistant was asked for findings with file evidence, classification and a suggested minimal fix,
and was told not to modify files. Every finding below was checked by hand before it was accepted.

| ID | Candidate finding | Evidence | Classification | Action |
|----|-------------------|----------|----------------|--------|
| F1 | The "room object does not match the request" guard is duplicated in `checkBookingAvailability` and `reasonCodeFor`, so the two can drift apart | `src/utils/bookingValidation.ts`: the same `room.id !== request.roomId` condition appears twice | **Confirmed** | Fixed: one `hasRoomMismatch()` predicate used by both functions, regression test added |
| F2 | The fixtures are exported as mutable arrays, so "bookings unchanged" (AC5) is a convention, not a guarantee | `src/data/rooms.ts`: `export const sampleBookings: Booking[]` | **Confirmed** | Fixed: arrays and entries frozen with `Object.freeze`, test tries to mutate them and expects a throw |
| F3 | `reasonCodeFor` reports only one code when several rules fail at once (e.g. an interval that is both too long and overlapping reports OVERLAP) | `reasonCodeFor` priority chain | **Plausible - unverified** | Not fixed: needs a product decision about which reason a user should see first; recorded as a limitation |
| F4 | The explanation panel can show text produced for a previous input if the user changes the times without pressing Explain again | `src/components/ExplanationPanel.tsx` keeps its result in state | **Plausible - unverified** | Not fixed in this scope: the panel is an optional feature from Practice #11; noted for the next iteration |
| F5 | The low-code engine reads the current time from the spec, so "past time" is only simulated, not real | `lowcode/spec/room.json` - `constraints.currentTime` | **Confirmed (limitation)** | Labelled as simulated in the report; not a defect of the spec-driven approach |
| F6 | Stored XSS through the room name or a category label | The assistant claimed user text reaches HTML | **Unsupported** | Rejected: React escapes by default, the low-code page writes text nodes only, and `grep` finds no `innerHTML`/`dangerouslySetInnerHTML`/`eval` in `src/` |

## Verification of the two fixes
- F1: `src/data/fixtures.test.ts` asserts that both functions report a mismatch for the same request,
  and that a matching room still returns AVAILABLE.
- F2: the same file asserts `Object.isFrozen()` for the arrays and their entries and that
  `push()` and an assignment both throw.
- After the fixes: 88 tests in 11 files pass, `tsc --noEmit` reports no errors.

## What was not done
No dynamic analysis of a deployed instance, no penetration test and no dependency exploit check
beyond `npm audit`. The review covered the code-based implementation; the low-code page was reviewed
by reading the spec and the engine, not by an independent agent run.