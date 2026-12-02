# Smart Campus — Room Availability Checker

Practice project for the Software Engineering course, extended for **Assignment #4**:
room catalog with capacity and equipment filters, a refactored domain layer, and automated
regression tests.

## Stack

- Vite 5 + React 18 + TypeScript 5
- Tailwind CSS (utility classes only, no component library)
- Vitest 2 + jsdom + @testing-library/react for the UI integration test

## Setup

```bash
npm ci            # install the locked dependencies
```

## Run

```bash
npm run dev       # http://localhost:5173
npm run build     # production bundle
npm run preview   # serve the built bundle
```

## Test

```bash
npm test          # vitest run — 45 tests in 5 files
npm run verify    # typecheck + tests + lint, the release gate
```

Expected result:

```
 ✓ src/utils/bookingValidation.test.ts (18 tests)
 ✓ src/utils/roomIdentity.test.ts (3 tests)
 ✓ src/domain/bookingRules.test.ts (8 tests)
 ✓ src/domain/roomFilters.test.ts (10 tests)
 ✓ src/App.test.tsx (6 tests)
 Test Files  4 passed (4)
      Tests  45 passed (45)
```

Other useful commands:

```bash
npx tsc --noEmit -p tsconfig.app.json   # type-check
npm run lint                            # eslint
```

## Structure

```
src/
├── domain/            pure rules, no React
│   ├── bookingRules.ts      interval / duration / overlap / blocked predicates
│   ├── roomFilters.ts       capacity (F1), equipment AND (F2), combined filter (F5)
│   ├── bookingRules.test.ts
│   └── roomFilters.test.ts
├── utils/
│   ├── bookingValidation.ts composer: violations -> { available, reasons }
│   ├── bookingValidation.test.ts   AC1–AC5 regression suite (T01–T18)
│   └── time.ts
├── components/        presentation only
│   ├── BookingChecker.tsx   room select, times, result banner (F4)
│   ├── FilterBar.tsx        criteria controls, equipment chips
│   ├── RoomCard.tsx         equipment list rendering
│   ├── DayTimeline.tsx
│   └── StatsBar.tsx
├── data/rooms.ts      12 fictional rooms + 8 bookings
├── App.tsx            state + filterRooms() + layout
├── App.test.tsx       UI integration tests (F1–F5, room switch)
│   └── utils/roomIdentity.test.ts   room/roomId mismatch guard (R-01)
└── types.ts           Room, Booking, Equipment, RoomType, AvailabilityStatus
```

## Behaviour

- **AC1–AC5** (unchanged from Assignment #3): interval sanity, 120-minute maximum, blocked
  room, overlap rule with endpoint touches allowed, no mutation of booking data.
- **AC6**: the layout stays usable at desktop and narrow widths; no horizontal scroll.
- **F1**: a room is shown only when `capacity >= attendees`.
- **F2**: a room is shown only when it contains **all** selected equipment items.
- **F3**: a blocked room is never reported as available.
- **F4**: changing the selected room (or a filter that swaps it) refreshes the result banner.
- **F5**: an impossible combination shows a clear empty state in both the catalog and the checker.

Data is fictional and in-memory; there is no backend, login or persistence.

