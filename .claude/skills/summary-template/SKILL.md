---
name: summary-template
description: Template for the consolidated per-story summary in docs/<STORY-KEY>-summary.md. Use when closing a story at the end of the pipeline.
---
 
# Story summary template
 
Write `docs/<STORY-KEY>-summary.md` (one file per story, never reuse another story's file) in exactly this structure:
 
```
# <STORY-KEY>: <story summary>
 
## Overview
Story, outcome in 2-3 sentences, date, branch, PR link and status.
 
## Requirements
Counts of FR / NFR / AC, key decisions from the clarifying questions, out of scope.
 
## Architecture and design decisions
Components, API, data model in a few lines. Design review: number of findings by severity and the key decisions.
 
## Implementation plan and Jira tasks
| Task | Jira key | Commit | Status |
 
## Code review
Verdict, findings table (ID, severity, issue, status), fixes applied.
 
## Verification
Test counts per file and total, smoke test results, manual checks and who confirmed them.
 
## Pull request
Link, status, reviewer checklist state.
 
## Agents and evidence
| Stage | Agent | Skill used | Report section in reports/<STORY-KEY>-report.md |
 
## Known limitations
```
 
Rules:
- Build it from the "Stage output summary" sections in `reports/<STORY-KEY>-report.md`, `git log`, and Jira. Do not invent numbers.
- Every number and Jira key must come from those sources.
- Keep it to about two pages.
 