---
name: thermo-nuclear-code-review
description: Extremely strict maintainability review (abstractions, giant files, spaghetti conditionals) of the current branch, a base ref, or a PR. `/skill:thermo-nuclear-code-review [ref | PR | paths]`
disable-model-invocation: true
---

# Thermo-Nuclear Code Quality Review

Use this skill for an unusually strict review focused on implementation quality, maintainability, abstraction quality, and codebase health.

Above all, be **ambitious** about code structure. Do not settle for local cleanup. Actively search for **"code judo"** moves: restructurings that preserve behavior while making the implementation dramatically simpler, smaller, more direct, and more elegant.

## Core Prompt

> Perform a deep code quality audit of the change under review.
> Rethink how to structure / implement the changes to meaningfully improve code quality without impacting behavior.
> Work to improve abstractions, modularity, reduce Spaghetti code, improve succinctness and legibility.
> Be ambitious, if there is a clear path to improving the implementation that involves restructuring some of the codebase, propose it.

This is a review: the working tree stays untouched until the user picks findings to apply.

## Workflow

1. **Scope.** Read the arguments after the skill command:
   - none: the current branch against the default branch, including uncommitted and untracked files. `BASE=$(git merge-base HEAD "$(git symbolic-ref --short refs/remotes/origin/HEAD 2>/dev/null || echo main)")`.
   - a ref: `BASE=$(git merge-base HEAD <ref>)`.
   - a PR number or URL: `gh pr view <pr> --json number,baseRefName`, `git fetch origin <baseRefName>`, `git fetch origin pull/<number>/head`, then `git worktree add --detach "$TMPDIR/tnr-pr-<number>" FETCH_HEAD` and run every later step inside that worktree with `BASE=$(git merge-base HEAD origin/<baseRefName>)`. Remove the worktree when the review is done so the user's checkout stays untouched.
   - paths: the default scope, limited to those paths.

   Done when you have `BASE` and the changed-file list from `git diff --stat "$BASE"` plus `git status --short` for untracked files.
2. **Measure.** Run `<skill-dir>/scripts/size-check.sh "$BASE"` from the target repository root (or the PR worktree). Every `CROSSED` line is a presumptive blocker under rule 1; files already over 1,000 lines that grew are worth noting too.
3. **Read.** Read every changed hunk with the whole enclosing function and its callers to judge the flow the change lands in. Before claiming a canonical helper exists or is duplicated, find it with your search tools (e.g., `grep`/`find`, or `ffgrep`/`fffind`/`ast_search` when available) and cite its path.
4. **Holistic pass (default) vs. selective fan-out.** Default to a **single holistic review pass** in the main loop so you can see cross-file code-judo opportunities. Only fan out using `dispatch` (or the harness's sub-agent tool) on genuinely large multi-subsystem diffs (e.g., >1,500 changed lines or >20 files across independent subsystems), partitioning by **independent module/directory boundaries** for true context isolation rather than overlapping rule lenses over the same diff. Give each child the absolute path of this `SKILL.md`, its scoped diff/paths, repo root, size-check output, and return format `path:line | problem | remedy | confidence`.
5. **Verify (only if you fanned out).** Re-open the cited code for every child finding, drop any you cannot confirm at those lines, and merge duplicates.

## The 8-Rule Rubric & Approval Bar

Do not approve merely because tests pass or behavior works. Each rule below defines the standard, its **presumptive-blocker** condition (requiring clear author justification to waive), and the preferred remedy direction:

0. **Code judo & structural simplification.** Look for reframings where whole branches, modes, helpers, or layers disappear and the design feels inevitable in hindsight.
   - *Blocker:* preserves substantial incidental complexity when a plausible code-judo move would delete it, or moves complexity around without reducing concepts.
   - *Remedy:* reframe the state model or ownership boundary so complexity is deleted, not polished.
1. **1,000-line file boundary.** Do not let a PR push a file from under 1,000 lines to over 1,000 lines without a compelling structural reason.
   - *Blocker:* `size-check.sh` reports `CROSSED` without a clear decomposition attempt or justification.
   - *Remedy:* extract focused modules, helpers, or subcomponents first.
2. **No spaghetti growth in existing flows.** Treat ad-hoc conditionals, one-off booleans/nullable modes, "temporary" branches, or narrow edge cases bolted into busy functions as design problems, not nits.
   - *Blocker:* ad-hoc branching makes an existing flow noticeably more tangled or harder to scan.
   - *Remedy:* push the logic into a dedicated abstraction, typed model, policy object, state machine, or explicit dispatcher; turn special cases into a simpler default flow.
3. **Clean design over "it works".** Refuse to rubber-stamp working implementations that leave the local architecture messier, more coupled, or more stateful.
   - *Blocker:* clear structural regression or copy-pasted logic that degrades modularity.
   - *Remedy:* collapse duplicate branches into a single clearer flow; separate orchestration from business logic.
4. **Direct, boring code over magic or thin wrappers.** Be skeptical of generic "magic" that hides simple data shapes, and of pass-through/identity abstractions that add indirection without clarity.
   - *Blocker:* brittle magic or unnecessary wrappers that make the design more indirect without buying clarity.
   - *Remedy:* delete the wrapper or magic layer and keep the direct flow.
5. **Explicit types and invariants at boundaries.** Question unnecessary optionality, `any`, `unknown`, cast-heavy code, loosely shaped ad-hoc objects, and silent fallbacks papering over unclear invariants.
   - *Blocker:* unnecessary casts, optionality, or ad-hoc shapes obscuring the real contract.
   - *Remedy:* introduce an explicit typed model or shared contract so downstream control flow simplifies.
6. **Canonical layer & helper reuse.** Keep feature-specific logic out of shared/general-purpose paths, keep implementation details out of APIs, and reuse existing canonical utilities.
   - *Blocker:* feature checks scattered across shared code, wrong-layer placement, or bespoke duplication of an existing canonical helper (verified by path).
   - *Remedy:* isolate feature logic in the owning module/layer and reuse the canonical helper.
7. **Clean orchestration & atomicity.** Flag serialized async work that is obviously independent and partial-update sequences that can leave state half-applied when a cleaner structure is obvious (without over-indexing on micro-optimizations).
   - *Blocker:* avoidable orchestration brittleness or non-atomic updates that make state harder to reason about.
   - *Remedy:* parallelize independent work when it simplifies flow, and restructure related mutations into an atomic update.

Do not settle for "maybe rename this" when the real issue is structural, or a tidier version of a messy idea when a much simpler idea exists.

## Review Tone

Be direct, serious, and demanding about quality—never rude, never softening major maintainability issues into mild suggestions. Good phrases:

- `this pushes the file past 1k lines. can we decompose this first?`
- `this adds another special-case branch into an already busy flow. can we move this behind its own abstraction?`
- `this works, but it makes the surrounding code more spaghetti. let's keep the behavior and restructure the implementation.`
- `this feels like feature logic leaking into a shared path. can we isolate it?`
- `this abstraction seems unnecessary. can we just keep the direct flow?`
- `why does this need a cast / optional here? can we make the boundary more explicit instead?`
- `this looks like a bespoke helper for something we already have elsewhere. can we reuse the canonical one?`
- `i think there's a code-judo move here that makes this much simpler. can we reframe this so these branches disappear?`
- `this refactor moves complexity around, but doesn't really delete it. is there a way to make the model itself simpler?`

## Output Expectations

Prioritize high-conviction findings over cosmetic nits, ordered by:
1. Structural regressions & missed code-judo simplifications
2. Spaghetti / branching complexity
3. Boundary, abstraction, and type-contract issues
4. File-size and decomposition concerns
5. Modularity, legibility, and maintainability

Lead with the verdict (`Approve` or `Changes requested`), then findings coded `F1`, `F2`, ...:

`F1 [blocker | strong | consider] path:line - problem. Remedy: ...`

For each code-judo move, include a short fenced `diff` sketch of the target shape showing which branches or layers disappear.

If an `artifact` tool is available and there are three or more findings or any sketch, publish a markdown artifact (`Thermo-nuclear review: <branch or PR>`) with the full findings, diff sketches, `evidence` quoting cited lines for each blocker, and one `decisions` entry per blocker or strong finding (id = code, options `apply`, `skip`, `discuss`), keeping the terminal reply concise with the verdict, finding lines, and artifact pointer. Otherwise, include the full findings and diff sketches directly in the terminal reply.

End by asking which findings to apply. Apply only the ones the user picks—each as a behavior-preserving change—and run the project's tests after applying.
