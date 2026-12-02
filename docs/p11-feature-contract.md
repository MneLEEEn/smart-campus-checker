# Feature contract — "Explain availability" (Practice #11)

Status: implemented, mock adapter by default. The deterministic checker remains the only
authority for availability.

## User story

> As a student, I want a short explanation of room availability so I understand the decision.

## Flow

```
student input (room, start, end)
        │
        ▼
validation (times, room label, limits)        ← src/domain/explanationContract.ts
        │
        ▼
existing deterministic checker                 ← src/utils/bookingValidation.ts
        │  { available, reasons, reasonCode }
        ▼
explanation orchestrator                       ← src/services/explainAvailability.ts
        │  validate input → adapter → validate output → fallback
        ▼
LLM adapter (mock now, server-side later)      ← src/services/explanationAdapter.ts
        │  { explanation: string }
        ▼
UI panel labelled "Generated explanation"      ← src/components/ExplanationPanel.tsx
```

The explanation never flows back into the checker: no booking, no status and no result object is
modified by the adapter (tested in `explanationAdapter.test.ts`).

## Contract

| Element | Value |
|---|---|
| Input | `roomLabel` (≤ 80 chars), `startLabel` `HH:MM`, `endLabel` `HH:MM`, `isAvailable` boolean, `reasonCode` |
| Reason codes | `AVAILABLE`, `OVERLAP`, `BLOCKED`, `TOO_LONG`, `INVALID_INTERVAL`, `PAST_TIME`, `ROOM_MISMATCH` |
| Output | `{ explanation: string }` — at most 2 sentences, at most 300 characters, single line |
| Fact rule | the text may only reuse times present in the input (`usesOnlyKnownFacts`) |
| Source label | `mock` · `model` · `fallback`, shown as a badge in the panel |
| Timeout | 8000 ms, then fallback |
| Fallback | deterministic sentence restating the confirmed status and the reason code |

## Failure behaviour

| Case | Behaviour |
|---|---|
| Empty room label | request rejected before the adapter runs; fallback text shown |
| Malformed time (`9am`) | rejected with "Start time must look like HH:MM." |
| Room label > 80 chars | rejected |
| Unknown reason code | rejected |
| Adapter throws | fallback + note "Explanation unavailable - showing the standard reason instead." |
| Adapter slower than 8 s | fallback with the same note |
| 3+ sentences or > 300 chars | output rejected, fallback used |
| Invented time (e.g. 14:30 not in input) | output rejected, fallback used |

## Safety and trust boundary

- No key in the browser: the mock adapter runs locally; a real adapter must be a server endpoint
  that receives only the structured facts (no free-text user input, no personal data).
- The model never sees the booking list — only `isAvailable` and `reasonCode`.
- User text and model output are treated as untrusted data (validated, length-limited, no HTML).
- The panel is visually distinct from the result banner and says "The availability status above is
  the confirmed result." — a user can always tell generated text from confirmed status (AC5).
- Data stays fictional and in-memory; nothing is sent anywhere in mock mode.

## Why the mock adapter is legitimate here

The practice sheet allows a clearly labelled mock when no API access is available in class. The mock
implements the same contract, the same validation and the same failure paths, so swapping in a
server adapter changes one module (`explanationAdapter.ts`) and nothing else.

## Acceptance criteria mapping

| AC | Where it is enforced | Test |
|---|---|---|
| AC1 existing rules unchanged | no change to `bookingRules.ts`; 68 tests pass | full suite |
| AC2 explanation agrees with the result | explanation built from `isAvailable` + `reasonCode`; output validator rejects invented times | `explanationContract.test.ts`, `explanationAdapter.test.ts` |
| AC3 empty / malformed / long input rejected | `validateExplanationInput` | 5 validation tests |
| AC4 timeout / error → safe fallback | `requestExplanation` + orchestrator catch | timeout and throw tests |
| AC5 generated text distinguishable | "Generated explanation" badge, source badge, confirmation note | `ExplanationPanel.test.tsx` |
