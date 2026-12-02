# Assignment #06 - security assessment

## Threat model
| Element | Content |
|---|---|
| Assets | correctness of the availability decision, the eight booking records, the published demo |
| Trust boundaries | browser -> application code (untrusted input); application -> static spec/hosting (trusted, same origin) |
| Attack surfaces | the start-time and duration inputs, the room-status control, the served JavaScript/JSON, the public URL |
| Likely misuse | requesting an interval that overlaps a booking and hoping for "Available"; tampering with the spec to change rules; flooding the public page |

## Input and output handling
| Check | Code-based | Low-code |
|---|---|---|
| Malformed time, empty input | interval sanity + `timeToMinutes` return a validation reason (T4-T6) | rules V1-V3 |
| Bounds | 120-minute limit and zero-duration rejection (T5, T4) | rules V4-V5 |
| XSS / injection | no `innerHTML`, no `dangerouslySetInnerHTML`, no `eval`, React escapes text | all values written with `textContent`; the only `innerHTML` assignment was removed |
| Exposed data | fictional rooms only; no personal data, no credentials | same |

## SAST, DAST, SCA
- **SAST** (source inspection): `tsc --noEmit` and `eslint` run clean; a manual read of every
  validation path and every HTML sink. The code-based side has no raw-HTML sink at all.
- **DAST** (safe runtime checks): manual submissions of empty time, `25:99`, duration 0, 121 and 999,
  and a past time - each produced a validation message, never a crash. Only the local application was
  exercised; no third-party system was scanned.
- **SCA** (dependencies): `npm audit` reported one high-severity advisory in the transitive `ws`
  package; `npm audit fix` upgraded it and a re-run reports **0 vulnerabilities**. The low-code track
  has no third-party runtime at all, so a real platform would own that update duty.

## Agent and tool permissions
- The AI assistant had repository read/write in a sandbox, no production credentials, no deployment
  rights and no access to any real data; its diffs were reviewed before acceptance.
- Prompt-injection exposure: the application sends no user text to a model in this scope. The optional
  explanation feature (Practice #11) keeps the model behind a mock adapter and validates its output;
  it is not part of the eight test cases.
- The published Bolt project is public by design and contains only fictional data.

## Residual risks
1. The low-code spec is executable logic: anyone who can edit `rules.json` can change decisions, so it
   must be reviewed like code.
2. The demo has no authentication; availability of a fictional room is public information.
3. The explanation feature, if enabled with a real model, would add a new trust boundary (prompt
   injection) that is out of scope here and is documented as such.