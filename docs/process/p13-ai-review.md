# AI review log (Practice #13, PR #3)

Reviewer: DeepSeek coding assistant, read-only over the branch diff. Three perspectives were assigned:
security, performance and tests. Every finding was checked against the code before it was accepted.

| ID | Perspective | Finding | Evidence | Severity | Status |
|----|-------------|---------|----------|----------|--------|
| A1 | Security | The new message interpolates `violation.duration` directly into the string | `src/utils/bookingValidation.ts` (TOO_LONG branch) | Low | **Unsupported as a risk**: the value is a number produced by `end - start`, never user text; React renders it as text, so no injection is possible |
| A2 | Tests | `T07c` asserts an exact substring; a future wording change will break it even if behaviour is correct | `bookingValidation.test.ts`, T07c | Low | **Confirmed, accepted**: the test exists to pin the message, that is its purpose |
| A3 | Tests | No test asserts the singular/plural switch ("1 minute" vs "30 minutes") | `T07b` / `T07c` | Low | **Confirmed, fixed**: T07b checks "1 minute", T07c checks "30 minutes" |
| A4 | Performance | `describe()` now builds two template strings per violation instead of one | `bookingValidation.ts` | Info | **Confirmed, not a defect**: runs once per check, microseconds; no allocation in a loop |
| A5 | Security | The diff introduces no secret, no new dependency and no external call | whole diff | - | Clean |
| A6 | Performance | No new work on the render path: the message is computed from the same violations array | whole diff | - | Clean |

## Verification
- A3 was verified by running the two tests and by reading the singular/plural branch of the code.
- A1 was verified by grepping for `innerHTML`/`dangerouslySetInnerHTML` (none) and by checking the type
  of `violation.duration` (`number | undefined`).
- A4 was verified by reading the call site: `describe` is called once per violation inside
  `checkBookingAvailability`, not per render frame.

## What the AI got wrong
The assistant first proposed A2 as a defect ("brittle test") and suggested asserting only the reason
code. That would have removed the very regression protection Issue #2 asks for, so it was rejected.