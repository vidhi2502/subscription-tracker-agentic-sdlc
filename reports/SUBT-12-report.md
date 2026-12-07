# Pipeline Report: SUBT-12

## Stage 01: requirements-agent (Phase A)
**Date/Time:** 2026-12-07

### What I did
Read Jira story SUBT-12 ("Filter Subscriptions by Category to View Category-Wise Spending") via the Atlassian MCP. Reviewed the full description and acceptance criteria. Composed 6 clarifying questions with proposed defaults, ready for Phase B once answers are received.

### Files consulted
- CLAUDE.md (project instructions)
- .claude/rules/node.md (coding rules)
- .claude/skills/requirements-template/SKILL.md (preloaded via skill tool)

### Skills used
- requirements-template

### Files created/modified
- reports/SUBT-12-report.md (created this file)

### Jira actions
- Read SUBT-12 via mcp__atlassian__jira_get_issue

### Stage output summary
- Story: "Filter Subscriptions by Category to View Category-Wise Spending" (SUBT-12, status: To Do, priority: Medium)
- The story adds category-based filtering to the subscription list page, with per-category spend totals and a clear-filter option.
- Key ambiguity: the current data model (name, cost, cycle, date) has no category field — this must be added.
- 6 clarifying questions drafted covering: data model migration, category definition strategy, spend normalisation, UI placement, default for uncategorised data, and filter persistence.
- Phase B will produce the full requirements document once answers are received.

### Open questions/risks
- If existing subscription records have no category, a migration/default strategy is needed before the filter can function.
- The list of built-in categories (Entertainment, Music, etc.) should be confirmed so the server-side enum can be locked down.

## Stage 01: requirements-agent (Phase B)
**Date/Time:** 2026-12-07

### What I did
Incorporated user answers to the 6 clarifying questions and produced the full requirements document for SUBT-12 (returned as the final message). Added a "requirements created" comment on the Jira story.

### Files consulted
- CLAUDE.md (project instructions)
- .claude/rules/node.md (coding rules)
- .claude/skills/requirements-template/SKILL.md (preloaded via skill tool)
- reports/SUBT-12-report.md (read before appending)

### Skills used
- requirements-template

### Files created/modified
- reports/SUBT-12-report.md (appended Phase B section)

### Jira actions
- Read SUBT-12 via mcp__atlassian__jira_get_issue
- Added comment "requirements created" on SUBT-12

### Stage output summary
- Produced requirements document for "Filter Subscriptions by Category to View Category-Wise Spending" (SUBT-12).
- Added optional `category` field to the subscription schema (Entertainment, Music, Shopping, Productivity, Utilities, Other).
- Server-side fixed enum of 6 categories; missing/null treated as "Uncategorised".
- Spending totals normalised to monthly equivalent (yearly ÷ 12) for per-category display.
- Filter UI: a `<select>` dropdown above the subscription list with an "All" default option.
- "Uncategorised" appears as a filter option only when at least one subscription has no category value.
- Filter state resets to "All" on every page reload — no persistence required.
- 5 Functional Requirements (FR-1 to FR-5), 4 Non-Functional Requirements (NFR-1 to NFR-4), 7 Acceptance Criteria (AC-1 to AC-7) defined.
- Out of scope: creating/editing categories, multi-category filter, budget limits, persistence, server-side filtering.
- Assumptions: existing JSON file will accept the new optional field without migration; `calc.js` already handles monthly normalisation.

### Open questions/risks
- Existing subscriptions in `data/subscriptions.json` will have no category value; "Uncategorised" treatment must be implemented gracefully.
- If the data file is hand-edited with an invalid category string, the server validation rule (FR-1) must reject it on the next write but tolerate it on reads to avoid crashing.
