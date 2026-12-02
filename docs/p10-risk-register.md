# Risk register — Practice #10

Project: Smart Campus Room Availability Checker (`D:\software\pract6\smart-campus`)
Baseline: checkpoint copy `smart-campus-checkpoint-practice10` (created before any edit)
Scoring: likelihood 1–3 × impact 1–3 = score 1–9 (lecture rubric)

| ID | Category | Cause → event → consequence | Component | Evidence | L | I | Score | Mitigation | Owner | Verification | Status |
|----|----------|-----------------------------|-----------|----------|---|---|-------|------------|-------|--------------|--------|
| R-01 | Correctness | The API takes `resolved room` and `request.roomId` separately → a caller can pass room A's object with room B's id → the blocked flag comes from one room and the overlaps from another, so the answer is confidently wrong | `src/utils/bookingValidation.ts` (`checkBookingAvailability`, `evaluate`) | `src/utils/roomIdentity.test.ts` failed before the fix: reason was “This room is blocked…” for a non-blocked requested room (`docs/p10-red-test.txt`) | 2 | 3 | **6** | **M1** — refuse to decide when `room.id !== request.roomId` | Developer | `npm run test` → 45/45, `roomIdentity` suite 3/3 | **Confirmed** |
| R-02 | Reliability | A lint error (unused import) sits in the test file → `npm run lint` exits 1 → reviewers and agents treat the repo as “red” and skip the check, so real findings hide behind a known failure | `src/utils/bookingValidation.test.ts:2` | `npx eslint .` → 1 error, 1 warning before the fix (`docs/p10-baseline-tests.txt` run, lint output in report) | 3 | 2 | **6** | **M2** — remove the import and add one `npm run verify` command | Developer | `npm run verify` → exit 0, lint 0 errors (`docs/p10-verify.txt`) | **Confirmed** |
| R-03 | Agent operations | AGENTS.md was written for Assignment #4 → it does not list `roomFilters.ts`, `App.test.tsx`, has no safe-command list, no forbidden paths and no review gate → an agent works from a stale map and proposes changes in the wrong layer | `AGENTS.md` | Diff against the current tree: 3 files missing from the structure list, no `## Commands`, no `## Boundaries` | 3 | 2 | **6** | Playbook patch (Task #06), applied after review | Developer | Re-read of AGENTS.md; `npm run verify` uses the documented command | **Confirmed** |
| R-04 | Privacy | Evidence screenshots keep absolute Windows paths (`C:\Users\ARMAN_PC\…`) → publishing the repository leaks the local account name | `docs/screenshots/*.png` (e.g. `fig5_notepad_skill_md.png`) | Visible path in the Notepad title/address area of the screenshot | 2 | 2 | **4** | Crop or blur the path band before submission; keep originals in the checkpoint only | Developer | Visual check of every attached screenshot | **Confirmed** |
| R-05 | Security / supply chain | `@supabase/supabase-js` is declared but never imported → an unused third-party package widens the dependency surface and misleads reviewers about a backend | `package.json` dependencies | `grep "supabase" src/` → 0 matches; `npm ls @supabase/supabase-js` → installed, no import | 2 | 2 | **4** | Proposed: remove the dependency in a separate change | Developer | `npm ls` after removal, `npm run verify` green | **Plausible — unverified impact** |
| R-06 | Reliability | The “current time” field starts at a hard-coded `08:00` → a user may read it as the real clock and judge availability for the wrong time | `src/components/BookingChecker.tsx` (`useState('08:00')`) | Source line; UI shows `08:00` on every load regardless of the clock | 2 | 2 | **4** | Proposed: label it “example time” or derive it from the clock with an injectable `now` | Developer | UI check + a test that injects a fixed clock | **Plausible** |
| R-07 | Maintainability | No formatter or style configuration → agent and human edits drift in formatting, producing noisy diffs that hide real changes | repository root (`.prettierrc` absent) | `Test-Path .prettierrc` → False; no `format` script in `package.json` | 2 | 1 | **2** | Proposed: add Prettier and a `format:check` step to `verify` | Developer | `npm run format:check` in `verify` | **Confirmed** |

**Top two ranked for action:** R-01 (score 6, correctness, worst consequence) and R-02
(score 6, reliability, cheapest fix). Both were mitigated in this practice; R-03 was closed by the
playbook patch. R-04…R-07 remain open and are listed in the release decision as conditions.

## Risk vs finding vs mitigation (definitions used above)

- **Risk** — a plausible event with an adverse consequence (the table rows).
- **Finding** — observed evidence: the failing test, the lint error, the stale structure list.
- **Mitigation** — the focused change that lowers likelihood or impact (M1, M2, playbook patch).
- **Residual risk** — what remains after the mitigation is verified; recorded in the release
  decision, not assumed to be zero.
