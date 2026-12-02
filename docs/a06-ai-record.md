# Assignment #06 - AI-use record and reflection

| Field | Value |
|---|---|
| Assistant | DeepSeek coding assistant (DeepSeek Harness session) and the Bolt agent |
| Date | 30.11.2026 |
| Model | DeepSeek, chat plus repository editing |
| Scope | feature implementation review, two fixes, documentation |

## Prompts (summarised)
1. "Review this code-based implementation read-only; give at least five findings with file evidence,
   classify each as confirmed / plausible / unsupported, and do not edit files."
2. "Fix the two confirmed findings with a minimal patch and add a regression test for each."
3. "Write the security assessment: threat model, input/output handling, SAST/DAST/SCA, agent permissions."
4. "Compare the code-based and low-code implementations on measured evidence, not impressions."

## What the assistant said that was not accepted
- It proposed that the room name could reach HTML and form a stored-XSS finding. Rejected after
  `grep` showed no `innerHTML`, `dangerouslySetInnerHTML` or `eval` in `src/`, and the low-code page
  writes text nodes only.
- It offered to refactor the whole validation module. Rejected: the assignment asks for a minimal fix,
  and a wider change would have invalidated the eight-case evidence.

## AI reflection (172 words)
The assistant was most useful in the review phase: it found the duplicated room-identity guard that I
had introduced myself in an earlier practice, and it proposed the freeze-the-fixtures fix, which turns
a comment into a runtime guarantee. It was least useful when it generalised: the XSS claim was wrong
for this codebase, and its offer to restructure the validation module would have created a diff far
larger than the two findings justify.

I verified every claim myself: I opened each cited file, ran the suite before and after the fixes
(84 -> 88 tests), and checked that the two new tests fail without the patches. The tests changed one
decision: I originally planned to only deduplicate the guard, but the freeze test showed that AC5 was
enforced by discipline alone, so both findings became code changes.

The repository instructions helped again - AGENTS.md states that validation lives in one module and
that fixtures are read-only, which is exactly what both fixes restore. Next time I would run the review
before writing the report, not after.