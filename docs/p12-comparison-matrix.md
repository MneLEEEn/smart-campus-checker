# Practice #12 - comparison matrix (measured where possible)

Times are wall-clock from this session, rounded to whole minutes. The code-based application was
built in earlier practices, so its "setup" figure covers only the work done for this practice
(cloning the state, running the existing checks, adding the T1-T8 acceptance suite). Figures for
building the app from scratch are NOT included for either track.

| Criterion | Code-based | Low-code (spec-driven) |
|---|---|---|
| Functional tests T1-T8 | **8 / 8** | **8 / 8** |
| Setup time | 1 min (existing repo, dependencies present) | 2 min (three JSON spec files + engine scaffold) |
| Implementation time | 3 min (acceptance suite + wiring) | 4 min (spec, generic engine, page, tests) |
| Debugging time | 0 min (0 defects found) | 0 min (0 defects found) |
| Testing time | 2 min | 1 min |
| Total for this practice | ~6 min | ~7 min |
| Unresolved defects | 0 | 0 |
| Customization | any rule change is a code change + review | rule change = edit `rules.json`, no page code touched |
| Security controls | React auto-escaping, no HTML sinks, `npm audit` 0 vulnerabilities | no HTML sinks (textContent only), no third-party runtime; spec is trusted same-origin data |
| Versioning / portability | git diff, CI-able, deploys as static build | JSON diffs are readable; no visual designer or version history in this simulation |
| Ongoing cost | free static hosting | free static hosting; a real platform would add a subscription tier |
| Platform limits | none observed for this scope | no designer, no per-room catalog, no auth/connectors (simulated platform) |

## Recommendation

Use the **code-based** implementation for the delivered product: it is the only one with a real
review/CI path and full control over validation, and it costs the same to host. Use the **low-code**
approach when the rules are simple, owned by a non-developer and change often: editing
`rules.json` needed no page code at all, and the same eight tests passed unchanged.

The low-code track here is a *simulated* platform: three JSON documents plus a generic evaluator,
not an Appsmith/Budibase project. It is labelled as simulated wherever it appears.