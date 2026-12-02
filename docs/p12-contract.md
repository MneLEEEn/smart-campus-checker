# Practice #12 - shared contract (one sheet for both implementations)

## User story
As a student, I want to check whether a campus room is free for a chosen start time and duration,
so that I know if I can use it.

## Acceptance criteria (identical for both tracks)
| ID | Criterion |
|----|-----------|
| AC1 | Start time must be in the future relative to the current time. |
| AC2 | Duration must be greater than zero and at most 120 minutes. |
| AC3 | Overlapping bookings make the room unavailable; touching intervals do not overlap. |
| AC4 | A blocked room is unavailable regardless of the interval. |
| AC5 | The decision is displayed clearly and existing bookings are never changed. |
| AC6 | Invalid input receives understandable feedback. |

## Inputs
- `startTime` - HH:MM, student input.
- `duration` - integer minutes, student input.
- `blocked` - room status flag (code-based: `Room.blocked`; low-code: `roomStatus` control).
- `bookings` - fictional fixtures: 09:00-10:00 and 11:00-12:30.
- `currentTime` - fixed at 08:00 so the tests are deterministic.

## Outputs
- `available` - boolean.
- `reasonCode` - AVAILABLE | OVERLAP | BLOCKED | VALIDATION.
- `message` - one human-readable sentence.

## Test inputs prepared before implementation
| # | Start | Duration | Room status | Expected |
|---|-------|----------|-------------|----------|
| T1 | 13:00 | 60 | open | Available |
| T2 | 09:30 | 60 | open | Unavailable, OVERLAP |
| T3 | 13:00 | 60 | blocked | Unavailable, BLOCKED |
| T4 | 13:00 | 0 | open | Validation error |
| T5 | 13:00 | 121 | open | Validation error |
| T6 | 07:00 | 60 | open | Validation error (past) |
| T7 | 10:00 | 60 | open | Available (touches both bookings) |
| T8 | any | any | any | Booking fixtures unchanged |