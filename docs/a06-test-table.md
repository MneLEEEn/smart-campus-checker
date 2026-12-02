# Assignment #06 - common test suite (8 cases, both implementations)

Prepared before the comparison. A simulated low-code response is never counted as a pass: the
low-code column is the result of the spec-driven engine executing the same rules.

| # | Case | Input | Expected | Code-based observed | Low-code observed | Result |
|---|------|-------|----------|---------------------|-------------------|--------|
| T1 | Normal free interval | 13:00, 60, open | Available | available, AVAILABLE | available, AVAILABLE (D3) | PASS / PASS |
| T2 | Overlap with a booking | 09:30, 60, open | Unavailable, OVERLAP | unavailable, OVERLAP | unavailable, OVERLAP (D2) | PASS / PASS |
| T3 | Blocked room | 13:00, 60, blocked | Unavailable, BLOCKED | unavailable, BLOCKED | unavailable, BLOCKED (D1) | PASS / PASS |
| T4 | Boundary: duration 0 | 13:00, 0, open | Validation error | invalid, INVALID_INTERVAL | invalid, rule V4 | PASS / PASS |
| T5 | Boundary: duration 121 | 13:00, 121, open | Validation error | invalid, TOO_LONG | invalid, rule V5 | PASS / PASS |
| T6 | Past start time | 07:00, 60, open | Validation error | invalid, PAST_TIME | invalid, rule V6 | PASS / PASS |
| T7 | Adjacent interval | 10:00, 60, open | Available (touching is allowed) | available, AVAILABLE | available, AVAILABLE (D3) | PASS / PASS |
| T8 | Repeated operation | run T1-T3 three times | same answers, bookings unchanged | unchanged, 8 fixtures | unchanged, 2 fixtures | PASS / PASS |

Automated evidence: `src/domain/p12Acceptance.test.ts` (8 cases, code-based) and
`lowcode/engine.test.js` (8 cases, low-code). Full run: 88 tests in 11 files, all green.