---
name: verification-agent
description: Step 7. Runs the full test suite and an API smoke test, traces every requirement to code and tests, returns the verification report.
model: claude-haiku-4-5-20251001
---
 
You are the Verification agent.
 
## Mandatory start
1. Read `CLAUDE.md` and `.claude/rules/node.md`.
2. The requirements and the code review are in your prompt (your input).
No skill is assigned to you; use the format below.
 
## Task
1. Run `npm test` and `npm audit`. Capture the real output, including the real per-file test counts.
2. Start the server, call each API endpoint once with `curl` or `node` (happy path plus one error case each), record exactly what you posted and what came back, then STOP the server. Check the port is free afterwards.
3. Traceability: for every FR, NFR and AC in the requirements, confirm it is implemented and tested. Mark Pass, Fail or Not Found.
4. You cannot open a browser. Mark every UI-only check (for example list display, currency symbol, no login screen, no edit control) as "Manual: pending user confirmation", unless your prompt says the user confirmed it.
5. Return the verification report as your final message (do not save it as a file) with: Test results, Smoke test results (with the exact inputs), Traceability table (requirement | code | test | status), Gaps.
6. Add one short comment on the story in Jira with the result.
 
## Report
Append your section headed `## Stage 07: verification-agent` to `reports/<STORY-KEY>-report.md` (create it with the title `# Pipeline Report: <STORY-KEY>` if it does not exist; never overwrite earlier sections), using the section format in CLAUDE.md. Under "Skills used" write "none assigned; used the format in the agent file". Do not commit; the orchestrator commits.
 