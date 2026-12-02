# Practice #12 - security checklist (Lecture #12 perspective)

## Input validation and output handling
| Check | Code-based | Low-code |
|---|---|---|
| Empty / malformed start time | rejected by `bookingRules` interval checks (T4-T6) | `V1`, `V2` rules, tests T4-T6 |
| Duration bounds | `exceedsMaxDuration`, `isWellFormed` | `V3`-`V5` rules |
| Past start time | `startsInFuture` | `V6` rule |
| HTML sinks in the codebase | none (`grep` finds no `innerHTML`, `dangerouslySetInnerHTML`, `eval`) | one sink removed: `resultBox.innerHTML = ''` replaced with `replaceChildren()`; all text uses `textContent` |
| User text reflected into HTML | React escapes by default; no raw HTML rendering | messages come from the spec, values are interpolated as text nodes |

## Permissions, sharing, secrets
- No authentication, no accounts, no personal data in either track.
- No secrets in the repository; the published Bolt project exposes only fictional data.
- The low-code spec is static JSON served from the same origin; an attacker who can edit it can
  change decisions, so the spec is treated as code: reviewed in the diff and versioned with it.

## Dependencies (SCA)
| Track | Finding | Action |
|---|---|---|
| Code-based | `npm audit` reported 1 high-severity issue in `ws` (transitive) | `npm audit fix` applied, re-audited: **0 vulnerabilities**, 84 tests still green |
| Low-code | no third-party runtime at all (vanilla JS + JSON) | nothing to update; the platform would own updates in a real product |

## Runtime checks (DAST, manual and safe)
- Submitted empty time, `25:99`, duration 0, 121, 999 and a past time: each produced a validation
  message and never a crash (screenshots and tests).
- No XSS payload was rendered because no user input reaches an HTML sink; the only interpolation is
  into a text node.
- No third-party service was scanned; only the local application was exercised.

## Residual risks
- The published demo is public and unauthenticated by design; anyone can query availability.
- The low-code evaluator whitelists functions but does not sandbox the spec: a malicious spec file
  is still executable logic (it can only call the whitelisted functions).