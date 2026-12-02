# AGENTS.md

## Project
Smart Campus room availability checker (Vite + React 18 + TypeScript + Tailwind, Vitest).
One fictional room catalog with fixed bookings. The product decision is an availability answer
only: no login, no backend, no database, no booking creation, no external deployment.

## Structure
- `src/domain/bookingRules.ts` — pure booking rules (interval, duration, overlap, room state)
- `src/domain/roomFilters.ts` — capacity (F1) and equipment (F2) filters, `filterRooms`
- `src/utils/bookingValidation.ts` — composes the rules into `{ available, reasons }`
- `src/utils/time.ts` — minutes <-> label conversion
- `src/components/BookingChecker.tsx` — the check form, timeline and result banner
- `src/components/FilterBar.tsx` — catalog criteria controls
- `src/data/rooms.ts` — sample rooms and bookings (fictional, must stay immutable)
- `src/utils/bookingValidation.test.ts` — T01–T18 acceptance regression suite
- `src/domain/*.test.ts`, `src/App.test.tsx` — predicate and UI integration tests
- `README.md` — setup, run and test commands

## Constraints
- Preserve AC1–AC6: interval sanity, 120-minute limit, blocked room, overlap rule with endpoint
  touches allowed, no mutation of booking data, clear desktop and mobile feedback.
- Preserve F1–F5: capacity filter, equipment filter (all selected items), blocked rooms never
  available, room switch refreshes the result, clear empty state.
- No backend, no authentication, no booking creation, no new routes, no analytics.
- No real personal data, secrets or production services in the repository.

## Engineering rules
- Prefer pure functions and the smallest possible change.
- Use at most two justified patterns; if a pattern is unnecessary, say so and skip it.
- Never mutate `bookings`, `sampleRooms` or `sampleBookings`.
- No new dependency without a stated reason and an explicit approval.

## Commands (safe to run)
- `npm run verify` — type check, full test suite and lint in one command (use this before
  proposing any acceptance or release decision).
- `npm run test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run dev`.
- There is no CI and no git hook yet; `npm run verify` is the whole gate.

## Boundaries (do not touch without approval)
- `dist/` — generated build output, never edit it by hand.
- `baseline/` and `docs/screenshots/` — evidence artifacts; add new files, do not rewrite old ones.
- `package.json` dependencies, `vite.config.ts`, `tailwind.config.js` — configuration changes
  need a written reason.
- Do not commit screenshots that contain absolute local paths, user names or account data.

## Verification and review gate
- Run `npm run verify` and paste the real output; a claim without output is not evidence.
- Report changed files, why each changed, and what remains unverified.
- One change at a time; the human reviews the diff and approves before merge or acceptance.
- Never claim a test passed, a deployment happened or a tool ran unless it is recorded.
