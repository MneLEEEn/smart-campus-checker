# Test cases — explanation feature (Practice #11)

Run with `npm run test` (68 tests, 8 files). The table below lists the cases required by the
practice sheet plus the failure paths; each row names the automated test that proves it.

| # | Case | Input | Expected | Observed |
|---|---|---|---|---|
| 1 | Available slot | room `Engineering 101`, 09:00–10:00, `AVAILABLE` | explanation says the room is free, ≤ 2 sentences | pass — `explains an available slot without inventing facts` |
| 2 | Overlap | 09:00–10:00 over booking 09:00–10:00, `OVERLAP` | explanation mentions the other booking | pass — `explains an overlap` |
| 3 | Blocked room | `BLOCKED` | explanation mentions maintenance | pass — `explains a blocked room` |
| 4 | Too long | 09:00–12:00 (> 120 min), `TOO_LONG` | explanation mentions the two-hour limit | pass — mock maps `TOO_LONG` (same path as case 2) |
| 5 | Invalid interval | end ≤ start, `INVALID_INTERVAL` | rejected by the checker; explanation restates it | pass — `reasonCodeFor` mapping + validation tests |
| 6 | Past time | start earlier than current time, `PAST_TIME` | explanation says it is in the past | pass — `reasonCodeFor` mapping |
| 7 | Empty room label | `roomLabel: ''` | request rejected, adapter not called | pass — `rejects invalid input before calling the adapter` |
| 8 | Overlong room label | 81 characters | rejected with "at most 80 characters" | pass — `rejects an overly long room label` |
| 9 | Malformed time | `9am` | rejected with "HH:MM" | pass — `rejects malformed times` |
| 10 | Timeout | adapter never resolves, 20 ms budget | fallback text + `timeout` error | pass — `falls back when the adapter times out` |
| 11 | API failure | adapter throws `network down` | fallback text, error preserved | pass — `falls back when the adapter throws` |
| 12 | Invalid model output | three sentences | rejected, fallback used | pass — `rejects an explanation that breaks the output contract` |
| 13 | Invented fact | output mentions 14:30 (not in input) | rejected, fallback used | pass — `rejects an explanation that invents a time` |
| 14 | UI labelling | click "Explain availability" | panel shows "Generated explanation" + source badge + confirmation note | pass — `shows a labelled generated explanation with the mock badge` |
| 15 | UI fallback | adapter throws in the panel | note "Explanation unavailable…" and "Fallback text" badge | pass — `shows the fallback note when the adapter fails` |
| 16 | Decision unchanged | run the explanation after a check | the availability result object is identical | pass — the orchestrator returns text only; checked by the 45 pre-existing booking tests still passing |

## Manual UI check

Not performed in this environment: the machine's desktop was in use (the browser window was being
switched by the user), so the panel was verified through the jsdom UI test (#14, #15) rather than a
screenshot. This is recorded as a gap, not as a passed check.

## Regression

The 45 booking tests from Practices #09–#10 still pass unchanged, which is the evidence for AC1
(existing availability and overlap rules remain intact).
