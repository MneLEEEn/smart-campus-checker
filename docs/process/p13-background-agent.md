# Background-agent task design (Practice #13, Issue #2)

Hypothetical asynchronous task. No paid background-agent access is used; this is a design.

## Task
Add the regression test for the 121-minute validation message (Issue #2) on an isolated branch and
open a pull request for human review.

## Scope
| Element | Rule |
|---|---|
| Branch | `agent/issue-2-regression`, created from `main` in a separate worktree |
| Allowed files | `src/utils/bookingValidation.test.ts` only |
| Allowed commands | `npx vitest run`, `npx tsc --noEmit -p tsconfig.app.json`, `git status`, `git diff` |
| Runtime | 20 minutes of agent time, then stop and report |
| Sandbox | repository clone only; no network beyond the package registry already installed |
| Prohibited | secrets, `.env`, production access, deployment, force-push, direct commits to `main`, editing `bookingValidation.ts` |
| Evidence | unified diff, full test output with totals, `tsc` exit code |

## Deliverables
1. A branch with one commit that references `#2`.
2. A pull request whose description links `#1` and `#2`, states the problem and the expected message.
3. The test log pasted into the PR body.

## Human approval
The agent stops after opening the PR. A human reviewer checks the diff, reruns the commands and
approves; without approval the PR is never merged.

## Rollback
If the tests fail or the diff touches a forbidden file, the agent deletes the branch, leaves `main`
untouched and reports the blocker. A merged change is reverted with `git revert <sha>` on `main`.