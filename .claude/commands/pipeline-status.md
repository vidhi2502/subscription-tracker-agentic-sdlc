---
description: Show pipeline progress for a story (no agents are run)
argument-hint: [STORY-KEY, optional]
---
 
Show the pipeline status. Do not run any subagent and do not change any file.
 
1. Story key: $ARGUMENTS. If empty, use the most recently modified file in `reports/` matching `*-report.md`.
2. Read `reports/<KEY>-report.md` and list the `## Stage NN:` headings that exist.
3. Print one table for stages 1 to 8: Stage | Agent | Report section present (yes/no).
4. Say whether `docs/<KEY>-summary.md` exists.
5. Run `git log --oneline -5`.
6. End with one line: the next stage to run, or "pipeline complete".
 