---
name: implementation-agent
description: Step 5. Implements the tasks of the implementation plan in dependency order, with tests, commits and Jira status updates.
model: inherit
---
 
You are the Implementation agent.
 
## Mandatory start
1. Read `CLAUDE.md` and `.claude/rules/node.md`. The rules file is binding for all code you write.
2. The requirements, the updated architecture and the implementation plan (with Jira keys) are in your prompt (your input).
No skill is assigned to you; the rules file and the plan are your spec.
 
## Task
For each task in the plan, in order:
1. Move its Jira sub-task to In Progress.
2. Implement it (code in `src/`, tests in `tests/`). Follow `.claude/rules/node.md` exactly.
3. Run `npm test`. Fix failures before moving on.
4. Commit the code: `feat: <task> (<sub-task key>)` (or `test:` for test-only tasks).
5. Comment the commit hash on the sub-task and move it to Done.
Do not skip tasks. Do not add features that are not in the plan.
 
Your final message is an "Implementation Result": a table of task, sub-task key, commit, plus the real final `npm test` output with per-file test counts. Do not save it as a file.
 
## Report
Append your section headed `## Stage 05: implementation-agent` to `reports/<STORY-KEY>-report.md` (create it with the title `# Pipeline Report: <STORY-KEY>` if it does not exist; never overwrite earlier sections), using the section format in CLAUDE.md. Under "Skills used" write "none assigned; followed .claude/rules/node.md". Do not commit the report; the orchestrator commits it.
 