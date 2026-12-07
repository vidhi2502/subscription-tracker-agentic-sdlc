# Subscription Tracker – Agentic SDLC
 
Small web app to track recurring subscriptions: monthly total, renewal dates,
upcoming renewals. Built end-to-end via an agentic SDLC pipeline in Claude Code.
 
## Stack
- Node.js 18+, Express, vanilla HTML/JS frontend
- Storage: JSON file in `data/` (no database)
- Tests: built-in `node:test` (no extra test framework)
 
## Project layout
- `src/` app code, `tests/` tests
- `docs/` one consolidated `<STORY-KEY>-summary.md` per story, plus `pipeline-log.md`
- `reports/` one consolidated `<STORY-KEY>-report.md` per story, with one section per agent
- `.claude/agents` subagents, `.claude/skills` templates, `.claude/rules` coding rules
 
## Jira
- Project key: `SUBT`. Access only through the Atlassian MCP. Never read `.env`.
- The orchestrator picks the story (Stories in SUBT with status To Do). One pipeline run handles one story.
- Only the Planning agent creates sub-tasks (one per task in the plan) under the story.
- Implementation agent moves sub-tasks To Do → In Progress → Done as it works.
- All other agents add one short comment on the story. Never modify the epic.
 
## Pipeline rules (all agents)
1. Read this file and `.claude/rules/node.md` before starting.
2. Your input comes in your prompt from the orchestrator: the story key and the previous stage's output. Do not look for previous stage documents on disk.
3. Use your assigned skill's template exactly. Do not invent your own format.
4. Do not save stage documents as files. Return your stage document as your final message. Before finishing, append your section to `reports/<STORY-KEY>-report.md`. If the file does not exist, create it with the title `# Pipeline Report: <STORY-KEY>`. Read it first and never overwrite earlier sections.
5. Never commit `.env` or secrets. Never merge the PR; a human approves.
6. Keep outputs concise.
7. Only claim what you actually did or saw. You cannot open a browser: anything that needs one is a manual check, not verified.
 
## Report section format (required, one section per agent)
Use exactly these headings:
 
    ## Stage NN: <agent-name>
    **Date/Time:** ...
    ### What I did
    ### Files consulted
    ### Skills used
    ### Files created/modified
    ### Jira actions
    ### Stage output summary
    (10 to 15 lines: key decisions, numbers and results of this stage)
    ### Open questions/risks
 
## Commits
Conventional commits with the story key, e.g. `feat: add store (SUBT-3)`.
The Implementation agent commits code per task. The PR agent commits its own files.
For every other stage the orchestrator commits and pushes after the human approves.
 