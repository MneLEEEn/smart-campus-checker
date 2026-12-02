# Assignment #06 - feature contract

## User, problem, scope (168 words)
Students and staff need a fast, trustworthy answer to one question: can I use this room at this time?
The problem is not booking - it is the decision. Today a person has to compare the clock, the room
status and a list of bookings by hand, and a mistake shows up as a double-booked room.

The feature is a single-screen availability checker for one fictional campus room. The user picks a
start time and a duration, marks the room as open or blocked, and receives a clear decision with a
reason code. Scope is deliberately small: one room, eight fictional bookings, no login, no payments,
no database, no personal data. Availability is computed by deterministic rules; there is no model in
the decision path, so the same inputs always produce the same answer and every rule can be tested.

The same contract is implemented twice - a code-based web application and a low-code, spec-driven
page - so the two approaches can be compared on identical inputs and rules rather than on opinions.

## Acceptance criteria (observable)
| ID | Criterion |
|----|-----------|
| AC1 | A start time earlier than the current time is rejected with a readable message. |
| AC2 | A duration of 0 minutes or more than 120 minutes is rejected with a readable message. |
| AC3 | An interval that overlaps an existing booking is reported Unavailable with reason OVERLAP. |
| AC4 | A blocked room is reported Unavailable with reason BLOCKED, whatever the interval. |
| AC5 | The decision is shown clearly and the eight sample bookings are unchanged afterwards. |
| AC6 | Any other invalid input (empty, malformed time, unknown room) gets a validation message, never a crash. |

## Inputs, outputs, sample data
| Item | Value |
|---|---|
| start time | HH:MM, default 13:00 for the "free" case, 09:00 for the overlap case |
| duration | integer minutes, 1..120 |
| room status | open / blocked |
| sample bookings | 09:00-10:00 and 11:00-12:30 (Engineering 101) |
| current time | fixed at 08:00 so results are reproducible |
| output | availability boolean, reason code (AVAILABLE, OVERLAP, BLOCKED, VALIDATION), one message |

Expected results for the eight cases are listed in `a06-test-table.md`.