# Assignment #06 - final engineering decision

## Confirmed defects and fixes
| ID | Defect | Fix | Evidence |
|----|--------|-----|----------|
| F1 | Room-identity guard duplicated in two functions | one `hasRoomMismatch()` predicate used by both | `src/data/fixtures.test.ts`, 2 tests |
| F2 | Fixtures exported as mutable arrays | arrays and entries frozen | same file, 2 tests |

## Remaining limitations and residual risks
- **F3** one reason code per decision: with several violated rules the user sees the highest-priority
  one (OVERLAP before TOO_LONG). Acceptable for a single-message UI; needs a product decision.
- **F4** the explanation panel (optional, Practice #11) can show text computed for previous inputs
  until the user asks again.
- **F5** the low-code engine takes "current time" from the spec, so the past-time rule is simulated.
- The demo is public and unauthenticated; only fictional data is exposed.
- No CI: the 88 tests run when a human runs them.

## Comparison summary (measured)
| Criterion | Code-based | Low-code |
|---|---|---|
| Tests T1-T8 | 8 / 8 | 8 / 8 |
| Build + repair time | ~6 min for this practice | ~7 min |
| Unresolved defects | 0 | 0 |
| Customization | code change + review | edit `rules.json` |
| Security controls | escaping by framework, 0 audit findings | no HTML sinks, no third-party runtime |
| Portability / versioning | git diff, CI-able, static build | JSON diffs, no designer or history |
| Ongoing cost | free static hosting | free static hosting (a real platform adds a paid tier) |

## Which approach and why
Use the **code-based** implementation for the delivered product: it is the only track with a real
review path, type checking and CI potential, and it costs the same to host. Use the **low-code** spec
where the rules change often and the owner is not a developer - a rule change did not touch the page
at all - but only on a real platform that provides a designer and version history.

## Release decision: READY WITH CONDITIONS
The feature meets AC1-AC6 on both tracks, both eight-case suites pass, and the two highest-value
review findings are fixed with tests. Conditions before any wider use:
1. run the suite in CI before merging;
2. decide the multi-violation message policy (F3);
3. keep the optional explanation behind its mock adapter or validate it server-side (F4);
4. treat `rules.json` as code in review.

## Next improvement
Add a second room and a room switcher to the low-code spec, so the "same rules, different data"
promise is demonstrated rather than asserted - that is the first place where the spec-driven approach
would show either its strength or its limits.