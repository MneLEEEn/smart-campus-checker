# Practice #12 - evidence bundle

## Live demo
- Code-based checker: https://smart-campus-room-av-kzof.bolt.host
- Low-code page (Bolt route): https://smart-campus-room-av-kzof.bolt.host/#/lowcode

## What is where
| Artifact | Path |
|---|---|
| Shared contract (AC1-AC6, T1-T8 inputs) | docs/p12-contract.md |
| Code-based acceptance suite | src/domain/p12Acceptance.test.ts |
| Low-code spec (data, form, rules) | lowcode/spec/room.json, form.json, rules.json |
| Low-code engine (generic evaluator) | lowcode/runtime/engine.js |
| Low-code page | lowcode/index.html, lowcode/runtime/ui.js |
| Low-code test suite | lowcode/engine.test.js |
| Comparison matrix | docs/p12-comparison-matrix.md |
| Security checklist | docs/p12-security-checklist.md |
| Screenshots | docs/screenshots/p12_*.png |
| Report | docs/p12-report.docx / .pdf |

## Results
- Code-based T1-T8: 8/8.
- Low-code T1-T8: 8/8.
- Full suite: 84 tests in 10 files, all green.
- npm audit: 1 high (ws) found and fixed, 0 vulnerabilities after the fix.

## Labelling
The low-code track is a simulated platform: JSON spec + generic evaluator + generated form, not an
Appsmith/Budibase project. It has no visual designer, connectors or version history.