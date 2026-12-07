# SUBT-12: Filter Subscriptions by Category

## Overview
Added category-based filtering to the subscription tracker, enabling users to view subscriptions grouped by category and see per-category monthly spending totals. The feature uses a fixed enum of 6 categories (Entertainment, Music, Shopping, Productivity, Utilities, Other), validates categories on the server for POST/PUT requests, and provides instant client-side filtering without server round-trips. Completed 2026-12-07 on branch `feature/subscription-tracker`. PR: https://github.com/vidhi2502/subscription-tracker-agentic-sdlc/pull/1 (open, awaiting review and merge).

## Requirements
- **5 Functional Requirements (FR-1 to FR-5)**: Fixed enum validation on write, category field on GET responses, frontend dropdown with "All" default, client-side instant filtering, per-category monthly spend totals with empty-state messages.
- **4 Non-Functional Requirements (NFR-1 to NFR-4)**: One-frame filtering performance (synchronous client-side), server-side enum validation on every write, no innerHTML usage, "All" pre-selected with no persistence, lenient handling of missing/unrecognized categories.
- **7 Acceptance Criteria (AC-1 to AC-7)**: Dropdown visible on load, "Uncategorised" appears only when needed, filter shows matching subscriptions with correct totals, "All" restores full list, empty state renders message and ₹0.00, POST/PUT validation returns 400 with specific error message.
- **Out of scope**: Creating/editing categories, multi-category filter, budget limits, persistence, server-side filtering.
- **Key design decision**: Separate write-time enum validation (`findCategoryEnumError`) from lenient read-path normalization (`normalizeCategoryField`) to tolerate hand-edited records with unrecognized categories without crashing.

## Architecture and design decisions
- **Components**: Backend (calc.js: validation/normalization), store.js (update method), server.js (POST/PUT/GET routes); Frontend (index.html: form select + filter dropdown + category total display, app.js: filtering functions).
- **API**: POST /api/subscriptions validates category enum; PUT /api/subscriptions/:id added for updates; GET /api/subscriptions normalizes all categories before returning.
- **Data Model**: Added optional `category` field (null if absent/unrecognized) to subscription records; `VALID_CATEGORIES` exported as shared constant across validation and normalization.
- **Design review**: 6 findings raised (2 HIGH, 2 MEDIUM, 2 LOW). All HIGH and MEDIUM findings fixed: test breakage resolved by updating category test cases and removing PUT 404 assertion; architecture document sections added; interaction between validation functions clarified; store.update semantics defined. 2 LOW findings noted but not fixed (store.update integration covered by tests; monthlyContribution duplication unavoidable in vanilla JS).

## Implementation plan and Jira tasks

| Task | Jira Key | Commit | Status |
|------|----------|--------|--------|
| Add VALID_CATEGORIES constant to calc.js | SUBT-13 | 71c5b02 | Done |
| Add findCategoryEnumError validation to calc.js | SUBT-14 | 8d15c74 | Done |
| Add normalizeCategoryField function to calc.js | SUBT-15 | b84a65b | Done |
| Add update method to store.js | SUBT-16 | 4551c15 | Done |
| Update server.js routes for category validation on POST/PUT | SUBT-17 | d17161f | Done |
| Add PUT /api/subscriptions/:id endpoint to server.js | SUBT-18 | 3ee5110 | Done |
| Update GET /api/subscriptions to normalize categories | SUBT-19 | 1b092fc | Done |
| Update form category input to select dropdown | SUBT-20 | 2082210 | Done |
| Add filter dropdown HTML to index.html | SUBT-21 | ce2a629 | Done |
| Add category total display HTML to index.html | SUBT-22 | 8d3bd18 | Done |
| Implement buildFilterDropdown function in app.js | SUBT-23 | e91bee9 | Done |
| Implement applyFilter function in app.js | SUBT-24 | 7870fbd | Done |
| Implement renderFilteredTotal function in app.js | SUBT-25 | b16b03a | Done |
| Wire filter dropdown to app.js filtering logic | SUBT-26 | dfb6b66 | Done |
| Update api.test.js: fix category test cases | SUBT-27 | 4399e27 | Done |
| Add unit tests for calc.js functions | SUBT-28 | 062aebc | Done |
| Add integration tests for PUT endpoint and category validation | SUBT-29 | d3ff97c | Done |

## Code review
**Verdict: PASS** after fixes applied.
- **Findings**: 1 Medium, 2 Low. Medium finding (M1) fixed: simultaneous empty-state bug in renderSubscriptions/renderFilteredTotal corrected to base visibility on allSubscriptions.length. Low findings (L1, L2) noted but not fixed: store.update lacks direct unit test (covered by integration tests); monthlyContribution formula duplicated (unavoidable vanilla JS architecture).
- **Test results**: 92 tests pass (all suites), 0 fail, 0 vulnerabilities.
- **Security**: No innerHTML, no eval, all input validated server-side, secrets excluded, IDs URL-encoded.
- **Error handling**: Missing file, corrupt JSON, invalid records, 404 for unknown IDs all handled correctly.

## Verification
**Test counts**: 92 total (20 API, 37 calc, 13 store, 8 category, 14 updated).
- **Smoke tests**: 8/8 passed (POST valid/invalid category, GET normalization, PUT valid/invalid, summary, DELETE unknown).
- **npm test**: 92 pass, 0 fail, duration 380ms.
- **npm audit**: 0 vulnerabilities.
- **Manual checks**: User confirmed all UI elements (dropdown, filter, empty state, category display) render correctly and filter behaves as expected.
- **Traceability**: All 5 FR, 4 NFR, 7 AC traced to implementation code and test coverage.

## Pull request
**Link**: https://github.com/vidhi2502/subscription-tracker-agentic-sdlc/pull/1
**Status**: OPEN (not merged; awaiting human approval per pipeline rules).
**Reviewer checklist**:
- [x] Requirements met (all FR/NFR/AC traced and verified)
- [x] Tests pass (92/92, 0 vulnerabilities)
- [x] No secrets in diff
- [x] Error handling reviewed
- [x] Docs and CHANGELOG updated

## Agents and evidence

| Stage | Agent | Skill Used | Report Section |
|-------|-------|-----------|-----------------|
| 1 | requirements-agent | requirements-template | Stage 01 (Phase A & B): Requirements document with 5 FR, 4 NFR, 7 AC |
| 2 | architecture-agent | architecture-template | Stage 02: Architecture with component diagram, API design, data flow |
| 3 | design-review-agent | architecture-template | Stage 03: 6 findings (2 HIGH, 2 MEDIUM, 2 LOW) with updates to architecture |
| 4 | planning-agent | (format only) | Stage 04: 17 dependency-ordered tasks, Jira sub-tasks created |
| 5 | implementation-agent | (format only) | Stage 05: All 17 tasks implemented, 92 tests pass, 17 commits |
| 6 | code-review-agent | code-review-checklist | Stage 06: M1 fix applied, 2 Low findings noted, 92/92 pass, 0 vulnerabilities |
| 7 | verification-agent | (format only) | Stage 07: 8/8 smoke tests pass, full traceability matrix, manual UI confirmed |
| 8 | pr-agent | pr-template, summary-template | Stage 08: Changelog updated, PR created/updated, summary written, Jira commented |

## Known limitations
- **UI-level filtering**: Frontend dropdown rendering, "Uncategorised" conditional appearance, filtered list display, and empty-state messages require manual browser verification; cannot be automated in node:test.
- **Category field optional**: Records without category display as "Uncategorised"; filter handles gracefully but requires at least one null-category subscription to show the option.
- **PUT endpoint API-only**: No edit UI implemented in this story; endpoint is testable but requires direct API calls (curl/REST client).
- **Category enum immutable**: 6 fixed categories (Entertainment, Music, Shopping, Productivity, Utilities, Other); no dynamic category creation in scope.
- **Legacy data tolerance**: Records with hand-edited unrecognized categories are served with category: null and console.warn; normalization is non-breaking per NFR-4.
