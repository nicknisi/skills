---
name: orchestrate
description: Orchestrate complex work from kickoff or mid-task in Pi using dynamic workflows, parallel sub-agents, and isolated worktrees while preserving progress and owning the integrated result.
disable-model-invocation: true
---

# Orchestrate

Use your judgment to finish the task. You may code, investigate, orchestrate, and review. There is no manager-only role or mandatory fan-out. Optimize time to a verified result (including review and rework) rather than token price alone.

## Start where the work stands

Keep the current lead and context. Check the goal, acceptance criteria, decisions, uncommitted changes, test results, and active workers before delegating. Invoking `/skill:orchestrate` mid-task preserves progress and reuses active work rather than restarting.

Briefly name the bottleneck and the orchestration shape that removes it, then act without asking permission for in-scope delegation. Existing approval gates for risky, destructive, or external actions still apply.

## Acceptance tests before big handoffs

Before handing off a large multi-file change, refactor, or migration to an autonomous run (`workflow`, `/goal`, background `dispatch`, or a remote worker), write a small set of outside-in acceptance tests first:

- Focus on what could look fine and still be broken (real end-to-end flows, property checks over generated inputs, or differential snapshots comparing current and new behavior).
- Keep the set small enough for the human to review every test, show which ones fail today and why, and get agreement before editing implementation code.
- Commit those tests and treat their paths as off-limits during implementation. If an acceptance test looks wrong or blocked mid-run, stop and report the blocker instead of editing the test to go green.

## Pick the right execution shape

Default to the lightest shape that removes the bottleneck:

1. **Stay in the main loop** when work is tightly coupled, small, or depends on dirty uncommitted edits that worktrees would not see.
2. **Ad-hoc `dispatch`** for a single wave of independent reads, second opinions, or up to ~8 disjoint `worktree: true` builders that do not need multi-stage plumbing. Use `background: true` when you have lead work to do in parallel, and inspect via `fleet`.
3. **Dynamic `workflow` (primary tool for real orchestration)** for multi-stage work (discover -> build -> verify, audit -> synthesize -> calibrate, map -> rank -> gated fix -> replay), large fan-outs (>8 items), structured JSON outputs (`schema`), deterministic JS processing between agent stages, human gates (`checkpoint()` / `ask()`), live progress in `/workflows`, or crash/stop journal replay (`relaunch`).

Check `workflow` `list` first and prefer a saved workflow when one already fits (such as `fresh-eyes` or `autoplan`).

## Authoring dynamic workflows

When writing an inline JS `workflow` script:

- **Structure for observability and replay:** start with `export const meta = { name, description };`, group stages with `phase('...')`, and keep prompts deterministic (no `Date.now()` or `Math.random()` inside prompts; pass timestamps through `args`) so `relaunch` replays completed agents from the journal.
- **Keep deterministic work in Node, judgment in agents:** use `process.getBuiltinModule('node:fs' | 'node:path' | 'node:child_process')` for file discovery, git metadata, scoring, sorting, and writing full artifacts to disk. Never spend an LLM call on deterministic bookkeeping.
- **Fan out cleanly:** pass zero-arg thunks to `parallel(() => agent(...))` or chain stages with `pipeline(items, ...stages)`. Handle `null` results (a failed `agent()` becomes `null` inside `parallel`/`pipeline` so one miss does not collapse a wave).
- **Exploit prompt-cache sharing:** read-only agents in a wave that share the same `model`, `effort`, `tools`, `systemPrompt`, and `schema` automatically share one cached prefix.
- **Use structured outputs and narrow returns:** pass `schema` whenever downstream stages or JS code aggregate results. Write large outputs to disk and keep the top-level `return` compact (summaries, counts, patch/report paths; never raw file dumps).
- **Gate human decisions in-script:** put `checkpoint(label)` or `ask(question, options)` before destructive, expensive, or user-choice steps, and guard against dismissed or headless runs (`ask` throws without a UI).
- **Let background runs finish:** `workflow` `run` starts in the background and returns `wf-xxxxxxxx` immediately. Do independent lead work or end your turn; the result arrives as a message when the run finishes (do not poll `status`).

## Choose models by the work

- **Fast, lower-cost models** (from the live catalog) for work you can reliably and deterministically verify: bounded implementation, repetitive edits, targeted research, and test runs. A worker's confidence or its own newly written tests are not enough on their own.
- **Frontier reasoning models** (from the live catalog) for uncertain, difficult, or high-risk work where verification requires judgment.

Resolve exact `provider/model` IDs from the available catalog (or omit `model` to use the session default); never invent IDs. Verify a representative slice before scaling an unproven model/task pairing, and escalate or take over if rework erases the savings.

## Hermetic children and write isolation

Children are hermetic: they do **not** inherit your conversation history or loaded skills, and they default to read-only tools (`read`, `grep`, `find`, `ls`). For every delegated worker:

- Pass the exact goal, acceptance check, relevant paths and decisions, write ownership, explicit `tools` (for builders), and any skill paths or constraints they need.
- Keep writes to overlapping files sequential. For parallel writers on disjoint files, pass `worktree: true` (`agent()` returns `{ value, patchPath, runId }`; `dispatch` writes a `.patch` next to the run artifact) and integrate patches centrally on the lead.
- **Worktrees start from committed `HEAD`, not your dirty working tree.** Never commit, stash, reset, or discard existing work just to make fan-out easier. Keep edits that depend on dirty state in the lead, or pass a verified snapshot explicitly.
- Worktrees isolate file writes, not secrets or network access. Give each worker only the tools it needs; children without delegation tools must return blockers to the lead rather than shelling out to bypass limits.

## Independent review and closing the task

Use a fresh-context reviewer for risky changes or uncertain conclusions, giving it the requirements and real artifacts without the team's verdict.

Honor user-set limits through real runtime controls (`maxTurns`, `timeoutMs`, `stallMs`, `workflow stop/pause`, `fleet cancel`) rather than fake limits in prose. Confirm stopped state before claiming work has halted, and account for every worker or patch before finishing.

Inspect integrated changes directly and rerun acceptance checks (and UI checks for interface work) on the merged result. Worker summaries never substitute for real verification. Report what shipped, checks that passed, and any remaining limits or unverified paths.
