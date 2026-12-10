---
name: be-delusional
description: >
  Rewrite a tame task or prompt into an order-of-magnitude, verifiable ask
  with a hard invariant and proof bar, then stop. Use when asked to be
  delusional or escalate a task 10x-100x.
---

# Be delusional

Rewrite a tame task or prompt into an order-of-magnitude, verifiable ask, then stop before executing.

Incremental prompts get incremental work. Asking to "make this a bit faster" invites local tweaks; an order-of-magnitude target forces profiling, structural redesign, and deleting whole layers. Even landing partway to a 100x goal beats a 20% tweak, as long as the target is locked to a hard invariant and an objective proof bar.

## Input

Take the task from the user's arguments, or fall back to their most recent request in this conversation. If neither exists, ask what task to escalate and stop.

When working inside a codebase or project, inspect the relevant files, benchmarks, git history, or test suite first so the baseline, target, and proof bar use real numbers and real surfaces.

## What makes a strong escalation

- **Same axis, order-of-magnitude leap.** Push the existing dimension (speed, simplicity, coverage, reliability, cost, rigor) far past what local tuning can reach, rather than adding unrelated features or scope. Common levers include:
  - **Metric leap**: push latency, throughput, memory, cost, build time, bundle size, or token use 10x-100x past current performance.
  - **Radical subtraction**: cut 50%+ of the code, config, dependencies, or workflow steps while preserving required behavior.
  - **Total systematization**: sweep an entire history or surface (every bug in git log, every endpoint, every config flag) into permanent automated checks or property tests instead of handling one case.
  - **Exhaustive proof or counterexample**: extract implicit invariants and formally verify them, fuzz them, or surface concrete counterexamples instead of spot-checking.
  Use, combine, or go beyond these levers when a sharper axis fits the task.
- **Concrete and falsifiable.** Express the target with numbers (`10x`, `100x`, `50%` cut, `0` remaining), universal scope (`every`, `all`), or formal criteria instead of vague adjectives.
- **Hard invariant.** Pair the extreme target with a guardrail that cannot be traded away (preserving existing behavior, zero test regressions, proving the property or producing a concrete counterexample) so the push forces real redesign rather than corner-cutting.
- **Objective proof bar and honest floor.** Name the measurement, test suite, diff stat, or counterexample search that proves success. Include the **honest floor**: if the full target hits a physical, algorithmic, or architectural wall, specify the evidence that proves the true ceiling so execution stops on a verified win instead of faking results or quitting early.

## Output

Write the upgraded prompt in a single fenced block the user can copy or run directly. Keep it punchy, direct, and in the user's voice: state the baseline, target, hard invariant, and proof bar (including the honest-floor ceiling check), and leave the implementation method to the executing agent.

If a short note on the measured baseline or the tame ceiling being replaced helps the user judge the rewrite, put a sentence or two above the block. Stop after the rewrite and offer to run it; wait for the user's go-ahead before executing.
