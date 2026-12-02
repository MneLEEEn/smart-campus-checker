# Agent-readiness audit — Practice #10

Audited commit: `D:\software\pract6\smart-campus` (after mitigations M1–M2)
Rubric: Lecture #10 readiness levels (Level 1 baseline · Level 2 documented · Level 3 agent-ready)

## Verdict: **Level 2 — Documented** (not Level 3)

The repository can be built, tested and verified by an agent from one command, and the playbook
explains the boundaries. It is **not** Level 3 because there is no CI, no git hook and no
formatter gate — nothing enforces the checks when a human is not watching.

## Evidence per criterion

| Criterion | Evidence | Status |
|---|---|---|
| Formatter | `.prettierrc` absent, no `format` script | ✗ missing |
| Linter | `eslint .` → 0 errors, 1 warning (`RoomCard.tsx` fast-refresh) | ✓ |
| Type checks | `tsc --noEmit -p tsconfig.app.json` → exit 0 | ✓ |
| Unit tests | `vitest run` → 45 passed / 45 (5 files) | ✓ |
| Pinned dependencies | `package-lock.json` committed | ✓ |
| README accuracy | install / run / test / structure match the tree; test count updated to 45 | ✓ (updated) |
| Folder layout | `src/domain` (rules) · `src/components` (UI) · `src/data` (fixtures) · `docs` (evidence) | ✓ |
| `.env.example` | no environment variables are read anywhere; nothing to document | n/a |
| Architecture notes | `README.md` “Structure” + `AGENTS.md` “Structure” | ✓ |
| AGENTS.md scope | one fictional catalog, no login/DB, AC1–AC6 and F1–F5 named | ✓ (patched) |
| Safe commands | `## Commands (safe to run)` lists `npm run verify`, test, lint, build, dev | ✓ (added) |
| Forbidden actions | `## Boundaries`: `dist/`, `baseline/`, `docs/screenshots/`, config and dependency changes | ✓ (added) |
| Review gate | “one change at a time; the human reviews the diff before merge or acceptance” | ✓ (added) |
| CI | no `.github/workflows` | ✗ missing |
| Git hooks | no `.husky`, no `pre-commit` | ✗ missing |
| Integration checks | `src/App.test.tsx` renders the real UI in jsdom (6 tests) | ✓ |
| Reviewable evidence | `docs/` holds test logs and screenshots; `baseline/` holds the pre-work diff | ✓ |
| Isolated dev environment | local Node 24 + Vite; no secrets, no production credentials in the repo | ✓ |

## Gaps that keep the repository at Level 2

1. **No CI.** `npm run verify` is documented but nothing runs it on push; a red result can be
   merged unnoticed.
2. **No formatter gate.** Style drift is invisible until it pollutes a diff (R-07).
3. **No hook.** There is no pre-commit check that would catch the lint error from R-02 earlier.
4. **Evidence hygiene.** Screenshots under `docs/screenshots/` still carry local absolute paths
   (R-04); a repository intended for agent consumption should not embed machine-specific data.

## AGENTS.md review (Task #06)

Before the patch the playbook was written for Assignment #4 and was **stale and incomplete**:

| Checked against | Result before | Result after |
|---|---|---|
| One fictional room catalog, no login/database | stated, but “one room per check” wording conflicted with the 12-room catalog | corrected to “one fictional room catalog” |
| Preserve AC1–AC6 | present | present, plus F1–F5 |
| No secrets / no external deployments | not stated | stated in Constraints and Boundaries |
| Run tests before proposing acceptance | “run existing tests” without a command | `npm run verify` named, with “a claim without output is not evidence” |
| Structure matches the tree | missing `roomFilters.ts`, `roomFilters.test.ts`, `App.test.tsx` | structure list matches all modules |
| Safe commands | absent | `## Commands (safe to run)` |
| Forbidden actions | absent | `## Boundaries (do not touch without approval)` |
| Review gate | absent | `## Verification and review gate` |

Patch applied (after review) to `AGENTS.md` — 35 → 51 lines. The patch is documentation only; no
application code changed with it.

## Residual readiness risk

An agent can still run `npm run build` and overwrite `dist/`, and it can add files under `docs/`.
The playbook forbids both, but nothing enforces it — that is exactly the Level 3 gap (CI + hooks).
