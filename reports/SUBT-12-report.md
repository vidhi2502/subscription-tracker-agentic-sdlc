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

## Stage 02: architecture-agent
**Date/Time:** 2026-12-07 15:37

### What I did
Read CLAUDE.md, .claude/rules/node.md, and all five existing source files to understand the current implementation. Followed the architecture-template skill to produce the architecture document for SUBT-12. Added a "architecture created" comment on Jira SUBT-12.

### Files consulted
- CLAUDE.md
- .claude/rules/node.md
- src/server.js
- src/store.js
- src/calc.js
- src/public/index.html
- src/public/app.js
- reports/SUBT-12-report.md

### Skills used
- architecture-template: Overview, Component Diagram, Components & Responsibilities, Technology Choices, Data Model, API Design, Data Flow, Risks & Open Questions

### Files created/modified
- reports/SUBT-12-report.md (appended this section)

### Jira actions
- Added comment "architecture created" on SUBT-12

### Stage output summary
- Architecture covers all 5 FRs and 4 NFRs from requirements.
- Key decision: separate write-time enum validation (`findCategoryEnumError`) from the store's lenient `isStoredRecord` check so hand-edited records with unknown categories are not silently dropped (NFR-4).
- New `normalizeCategoryField()` function in calc.js converts absent/unrecognised category to null with console.warn before serving (FR-2, NFR-4).
- New PUT `/api/subscriptions/:id` route added to satisfy FR-1 and AC-7 (create or update validation).
- `store.js` gains an `update(id, fields)` method to support PUT.
- `VALID_CATEGORIES` constant exported from calc.js and shared across validation and normalization.
- Filter dropdown built dynamically in app.js: "All" + 6 enum values + conditional "Uncategorised" (FR-3, AC-2).
- All filtering and total recalculation is synchronous client-side (no server round-trip, NFR-1).
- Category form input changed from free-text `<input>` to `<select>` constrained to valid enum values.
- Currency symbol stays ₹ (requirements example £ treated as a placeholder).
- No edit UI for subscriptions in this story; PUT endpoint is API-only.

### Open questions/risks
- `isStoredRecord` tolerance: must remain lenient so records with unrecognised categories survive a file reload — normalization handles them at response time.
- PUT endpoint has no UI; it is implemented and testable but the edit form is out of scope for this story.
- Case-sensitive enum: "entertainment" (lowercase) will return 400 — the category select in the form prevents this from happening through the UI.

## Stage 03: design-review-agent
**Date/Time:** 2026-12-07 15:41

### What I did
Read CLAUDE.md and .claude/rules/node.md. Reviewed requirements (SUBT-12 stage 1) and architecture (SUBT-12 stage 2) against the existing codebase (src/calc.js, src/server.js, src/store.js, src/public/app.js, src/public/index.html, tests/api.test.js). Checked all 5 FRs, 4 NFRs, and 7 ACs for coverage. Identified 6 findings across requirements coverage, test breakage, structural completeness, and design clarity. Applied all accepted findings to the architecture to produce the updated document. Added comment on SUBT-12 in Jira.

### Files consulted
- CLAUDE.md
- .claude/rules/node.md
- reports/SUBT-12-report.md
- src/calc.js
- src/server.js
- src/store.js
- src/public/app.js
- src/public/index.html
- tests/api.test.js

### Skills used
- architecture-template: used to verify required sections (Overview, Component Diagram, Components & Responsibilities, Technology Choices, Data Model, API Design, Data Flow, Risks & Open Questions) and to structure the updated architecture returned in my final message.

### Files created/modified
- reports/SUBT-12-report.md (appended this section)

### Jira actions
- Added comment "design review done, 6 findings" on SUBT-12

### Stage output summary
- 6 findings raised: 2 HIGH, 2 MEDIUM, 2 LOW.
- DR-01 (HIGH): Three tests in api.test.js will break — category trim test uses "Work" (not in VALID_CATEGORIES), and "no edit endpoint" block explicitly asserts PUT returns 404. Implementation agent must update these tests.
- DR-02 (HIGH): Architecture document was missing Section 2 (Component Diagram, Mermaid) and Section 4 (Technology Choices) required by the architecture-template. Both added in updated architecture.
- DR-03 (MEDIUM): Interaction between existing lenient `findCategoryError` (called by `findValidationError` / `isStoredRecord`) and new `findCategoryEnumError` was unspecified. Clarified: server.js calls both in sequence on write paths; `isStoredRecord` continues using lenient version (NFR-4 compatibility).
- DR-04 (MEDIUM): `store.update(id, fields)` semantics were undefined. Clarified as full-record replace (all fields required, validated upstream by `findValidationError` + `findCategoryEnumError`); returns `null` if id not found.
- DR-05 (LOW): `normalizeCategoryField` not defined as pure vs. mutating. Clarified as a pure function returning a new array of new objects, consistent with `withNextRenewal`.
- DR-06 (LOW): Dual-total ambiguity — `GET /api/summary` global total vs. new per-category `#category-total`. Clarified in updated architecture Data Flow and API Design sections.
- All 5 FRs and 4 NFRs are traceable to components or endpoints in the updated architecture.

### Open questions/risks
- The implementation agent must update api.test.js to remove/replace tests for the old free-text category and the "no edit endpoint" PUT assertion before those tests are run against the new code.
- PUT endpoint has no edit UI in this story; the route is API-only and must be tested via api.test.js only.

## Stage 04: planning-agent
**Date/Time:** 2026-12-07 15:45

### What I did
Read CLAUDE.md and .claude/rules/node.md. Analyzed the requirements, architecture, and design review for SUBT-12. Broke down the implementation into 17 dependency-ordered tasks covering project setup, backend logic (calc.js, store.js, server.js routes), frontend UI (index.html, app.js), and comprehensive tests. Created 17 Jira sub-tasks under SUBT-12 (one per task), with blocked-by information in descriptions.

### Files consulted
- CLAUDE.md
- .claude/rules/node.md
- reports/SUBT-12-report.md (read before appending)

### Skills used
None assigned; used the format in the agent file.

### Files created/modified
- reports/SUBT-12-report.md (appended this section)

### Jira actions
Created 17 sub-tasks under SUBT-12:
- SUBT-13: [Task 1] Add VALID_CATEGORIES constant to calc.js
- SUBT-14: [Task 2] Add findCategoryEnumError validation to calc.js
- SUBT-15: [Task 3] Add normalizeCategoryField function to calc.js
- SUBT-16: [Task 4] Add update method to store.js
- SUBT-17: [Task 5] Update server.js routes for category validation on POST/PUT
- SUBT-18: [Task 6] Add PUT /api/subscriptions/:id endpoint to server.js
- SUBT-19: [Task 7] Update GET /api/subscriptions to normalize categories
- SUBT-20: [Task 8] Update form category input to select dropdown
- SUBT-21: [Task 9] Add filter dropdown HTML to index.html
- SUBT-22: [Task 10] Add category total display HTML to index.html
- SUBT-23: [Task 11] Implement buildFilterDropdown function in app.js
- SUBT-24: [Task 12] Implement applyFilter function in app.js
- SUBT-25: [Task 13] Implement renderFilteredTotal function in app.js
- SUBT-26: [Task 14] Wire filter dropdown to app.js filtering logic
- SUBT-27: [Task 15] Update api.test.js: fix category test cases
- SUBT-28: [Task 16] Add unit tests for calc.js functions
- SUBT-29: [Task 17] Add integration tests for PUT endpoint and category validation

### Stage output summary
- Produced implementation plan with 17 tasks ordered by dependency: backend logic (Tasks 1-7), frontend UI (Tasks 8-14), tests (Tasks 15-17).
- Backend path: export category enum constant → validation functions → normalization → store.update() → server routes for POST/PUT/GET.
- Frontend path: add HTML elements (filter dropdown, category total) → implement filtering functions (buildFilterDropdown, applyFilter, renderFilteredTotal) → wire event listeners.
- Test path: fix existing broken tests in api.test.js, add unit tests for calc.js functions, add integration tests for PUT endpoint and category validation.
- All 5 FRs and 4 NFRs mapped to tasks; blocked-by relationships documented.
- No blocked tasks at the start; Task 1, Task 4, Task 8, Task 9, Task 10 are ready to begin immediately.

### Open questions/risks
- Implementation agent must follow strict dependency order: Tasks 1, 4, 8, 9, 10 unblock Tasks 2, 3, 5, 6, 7, 11, 12, 13, 14, etc.
- Task 15 (fix existing tests) depends on Tasks 2, 5, 6 being implemented before tests can pass.
- All sub-tasks start in To Do status; Implementation agent will move them to In Progress / Done as work progresses.

## Stage 05: implementation-agent
**Date/Time:** 2026-12-07 16:05

### What I did
Read CLAUDE.md and .claude/rules/node.md. Read all existing source files (calc.js, store.js, server.js, index.html, app.js) and all three test files. Implemented all 17 tasks from the implementation plan in dependency order, running npm test after each task before committing. Moved each Jira sub-task To Do -> In Progress -> Done and commented the commit hash. Appended this section to the report.

### Files consulted
- CLAUDE.md
- .claude/rules/node.md
- src/calc.js, src/store.js, src/server.js
- src/public/index.html, src/public/app.js
- tests/calc.test.js, tests/api.test.js, tests/store.test.js
- reports/SUBT-12-report.md

### Skills used
none assigned; followed .claude/rules/node.md

### Files created/modified
- src/calc.js (VALID_CATEGORIES, findCategoryEnumError, normalizeCategoryField; removed CATEGORY_MAX_LENGTH; simplified findCategoryError)
- src/store.js (update method)
- src/server.js (findCategoryEnumError chained in POST; PUT /api/subscriptions/:id route; GET uses normalizeCategoryField)
- src/public/index.html (category select in form; filter dropdown; category-total and category-empty elements)
- src/public/app.js (buildFilterDropdown, applyFilter, renderFilteredTotal, renderFiltered; refresh wired to filter)
- tests/calc.test.js (updated findValidationError category test; added VALID_CATEGORIES, findCategoryEnumError, normalizeCategoryField describe blocks)
- tests/api.test.js (category test updates; new PUT describe block)
- tests/category.test.js (created: 8 integration tests across 5 describe blocks)

### Jira actions
- Transitioned SUBT-13 through SUBT-29 each: To Do -> In Progress -> Done
- Commented commit hash on each sub-task (17 comments total)

### Stage output summary
- Implemented all 17 tasks; test suite grew from 70 to 92 tests (all pass, 0 fail).
- Key design decision: kept CATEGORY_MAX_LENGTH in findCategoryError temporarily; removed it in Task 5 (SUBT-17) alongside wiring findCategoryEnumError, to avoid a temporary test regression.
- findCategoryEnumError trims the value before checking, so '  Entertainment  ' is accepted.
- normalizeCategoryField is a pure function: sets category: null for absent/unrecognised values, calls console.warn for unrecognised ones.
- store.update performs full-record replace; GET route pipes results through normalizeCategoryField before withNextRenewal so every list item has an explicit category field.
- PUT response is not normalized (by design, same as POST); tests verify category state via GET after a blank-category PUT.
- Frontend: buildFilterDropdown rebuilds options on every refresh and preserves selection; applyFilter is synchronous (no server round-trip); renderFilteredTotal shows "No subscriptions found in this category." empty state.
- 17 commits on feature/subscription-tracker, one per task with conventional commit prefix (feat:/test:).
- Final: tests 92, suites 29, pass 92, fail 0, duration ~414 ms.

### Open questions/risks
- POST response does not normalize category to null (consistent with current design; GET is the canonical read path). Verification agent should confirm this is acceptable per FR-2.
- PUT endpoint has no edit UI in this story; it is API-only and exercised only through tests.

## Stage 06: code-review-agent
**Date/Time:** 2026-12-07 16:09

### What I did
Read CLAUDE.md and .claude/rules/node.md. Read all files in src/ and tests/. Ran `npm audit` and `npm test`. Evaluated all 7 areas in the code-review-checklist. Found one Medium and two Low issues. Fixed the Medium finding in src/public/app.js, re-ran tests (92/92 pass). Added a comment on SUBT-12 in Jira.

### Files consulted
- CLAUDE.md
- .claude/rules/node.md
- src/calc.js, src/store.js, src/server.js
- src/public/index.html, src/public/app.js, src/public/styles.css
- tests/calc.test.js, tests/api.test.js, tests/store.test.js, tests/category.test.js
- reports/SUBT-12-report.md
- package.json

### Skills used
- code-review-checklist: evaluated all 7 areas
  - Correctness: PASS
  - Security: PASS
  - Error Handling: PASS
  - Test Coverage: PASS
  - Code Clarity: PASS
  - DRY Principle: PASS (Low finding only, not fixed)
  - Dependency Safety: PASS

### Files created/modified
- src/public/app.js (M1 fix: `renderSubscriptions` and `renderFilteredTotal` corrected to use `allSubscriptions.length` for `listEmpty` visibility and `categoryEmpty` visibility)
- reports/SUBT-12-report.md (appended this section)

### Jira actions
- Added comment on SUBT-12 with review verdict and summary of M1 fix

### Stage output summary
- `npm audit`: found 0 vulnerabilities.
- `npm test`: 92 tests, 29 suites, 92 pass, 0 fail (before and after fix).
- One Medium finding fixed (M1): `renderSubscriptions` used filtered-list length to decide whether to show `listEmpty` ("No subscriptions yet."). When a filter matched no items but subscriptions existed, both `listEmpty` and `categoryEmpty` appeared simultaneously. Fixed by basing `listEmpty.hidden` on `allSubscriptions.length > 0` and `categoryEmpty.hidden` on `!(allSubscriptions.length > 0 && filtered.length === 0)`.
- Two Low findings noted but not changed: (L1) `store.update` has no direct unit test in store.test.js — covered adequately by integration tests in api.test.js and category.test.js; (L2) `monthlyContribution` formula duplicated in calc.js and app.js — unavoidable given the vanilla-JS no-module architecture.
- All FR-1 through FR-5 and all 4 NFRs confirmed implemented correctly against the requirements.
- Security: no `innerHTML` usage, no `eval`, all user input validated server-side, secrets excluded, IDs URL-encoded.
- Error handling: missing file, corrupt JSON, invalid records, 404 for unknown IDs all handled.

### Open questions/risks
- The frontend empty-state fix is a UI-only change and cannot be automated in the existing node:test suite (browser-free). The verification agent should do a manual smoke-test noting that "No subscriptions yet." and "No subscriptions found in this category." never appear simultaneously.
