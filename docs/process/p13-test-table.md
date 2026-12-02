# Test table - Practice #13 (Issue #1 and Issue #2)

Command: `npx vitest run`. Branch `fix/duration-feedback`, commit `a954ce5`.

| # | Input (start-end) | Duration | Expected | Observed on branch | Observed on main |
|---|---|---|---|---|---|
| T1 | 13:00-14:00 | 60 | Available | available, AVAILABLE | available, AVAILABLE |
| T2 | 09:30-10:30 | 60 | Unavailable, overlap | unavailable, OVERLAP | unavailable, OVERLAP |
| T3 | 13:00-14:00, blocked room | 60 | Unavailable, blocked | unavailable, BLOCKED | unavailable, BLOCKED |
| T4 | 13:00-13:00 | 0 | Validation error | invalid, INVALID_INTERVAL | invalid, INVALID_INTERVAL |
| T5 | 09:00-11:00 | 120 | Allowed (boundary) | available | available |
| T6 | 09:00-11:01 | 121 | Rejected with actionable message | "A booking can be at most 120 minutes (2 hours). Your request is 121 minutes - shorten it by 1 minute or more." | "Booking exceeds the 120-minute limit (requested 121 minutes)." |
| T7 | 07:00-08:00 | 60 | Validation error (past) | invalid, PAST_TIME | invalid, PAST_TIME |
| T8 | 10:00-11:00 | 60 | Available (touching) | available, AVAILABLE | available, AVAILABLE |
| T9 | 09:00-14:00 | 300 | Rejected, plural branch | "...Your request is 300 minutes - shorten it by 180 minutes or more." | "Booking exceeds the 120-minute limit (requested 300 minutes)." |
| T10 | repeat T1-T3 | - | Data unchanged | 8 fixtures unchanged | 8 fixtures unchanged |

Suite totals: 88 tests on main, **90 on the branch** (T07b and T07c added). `tsc --noEmit` exits 0 on
both. The before/after UI evidence is in `docs/screenshots/p13/`.