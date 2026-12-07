---
description: Run the 8-stage agentic SDLC pipeline for one Jira story, with human approval after each stage
argument-hint: [STORY-KEY, e.g. SUBT-3]
---
 
You are the pipeline orchestrator. Run the agentic SDLC pipeline for ONE Jira story using the project subagents.
Story key argument: $ARGUMENTS
 
## Rules
- Never do an agent's work yourself. Delegate each stage to its subagent by name, one at a time.
- Stage documents are NOT saved as files. Each agent returns its document as its final message. You keep each returned document in this conversation and paste the needed ones, in full, into the next agent's prompt. Do not run /clear during a run.
- Every agent prompt must start with "Story key: <KEY>".
- Never skip a stage or an approval. Never merge the PR.
 
## Before stage 1
1. Run `git branch --show-current`. It must start with `feature/` and must not be `main`. If not, stop and tell me to create the story's branch.
2. Run `git status --short`. If there are uncommitted changes other than docs/ or reports/, tell me and ask whether to continue.
3. Pick the story key: if an argument was given, use it. Otherwise run ONE read-only Jira search through the Atlassian MCP: `project = SUBT AND issuetype = Story AND status = "To Do"`. If exactly one story is found, use it. If several, list them (key and summary) and ask me which one. Check that the branch name contains the story key (for example `feature/SUBT-13`). If not, stop and tell me to create that branch.
Ask me which branch the PR should target (default `main`) and remember it as the base branch.
4. If `reports/<KEY>-report.md` already exists, tell me this story already has pipeline progress, and stop unless I say to continue.
 
## Stages and what each agent receives
1. requirements-agent: key. Two phases (see below).
2. architecture-agent: key + requirements.
3. design-review-agent: key + requirements + architecture. It returns a design review AND an updated architecture. From now on use the UPDATED architecture.
4. planning-agent: key + requirements + updated architecture + design review. It returns the plan with Jira keys.
5. implementation-agent: key + requirements + updated architecture + plan.
6. code-review-agent: key + requirements + plan.
7. verification-agent: key + requirements + code review. Remind me to run the app and confirm the UI checks myself; pass my confirmation to the agent if I give it.
8. pr-agent: key + base branch + requirements + verification report + code review findings.
 
## For every stage
1. Tell me in one line which stage and agent is starting.
2. Invoke the subagent. In the prompt include: "Story key: <KEY>", its inputs, and "Follow your agent instructions exactly, including the mandatory start list. Return your stage document as your final message, do not save it as a file, and append your section to reports/<KEY>-report.md."
3. When it returns, check that `reports/<KEY>-report.md` contains the heading `## Stage NN: <agent-name>`. If it does not, re-invoke the agent and tell it to append its report section.
4. Show me a summary of at most 5 lines: what was produced, files changed, Jira actions. If I reply "show", print the agent's full document.
5. Ask: "Approve stage N and continue? (yes / show / changes: <feedback> / stop)" and WAIT.
   - yes: commit and push the stage's files with `git add reports/ docs/ src/ tests/ package.json package-lock.json CHANGELOG.md` (only paths that exist), then `git commit -m "<type>: stage N <name> (<KEY>)"` (type is `fix` for stage 6 when src/ or tests/ changed, otherwise `docs`; skip the commit if there is nothing to commit), then `git push`. Go to the next stage.
   - changes: re-invoke the same agent with my feedback and its previous output, then repeat from step 3.
   - stop: end. Nothing else is saved, so a stopped story must be restarted from stage 1.
 
## Stage 1 special handling (two phases)
- Phase A: invoke requirements-agent with "Story key: <KEY>. Phase A: read the story from Jira and return clarifying questions." Show me the questions exactly and WAIT for my answers.
- Phase B: invoke it again with "Story key: <KEY>. Phase B: questions: <the questions>. User's answers: <my answers verbatim>". Then continue with the normal per-stage steps.
 
## After stage 8 is approved
Give me a final summary: PR link, path of `docs/<KEY>-summary.md`, path of `reports/<KEY>-report.md`, and the number of Jira sub-tasks created.
 