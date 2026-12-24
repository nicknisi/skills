---
name: reflect
description: Mine the active conversation for durable learnings into skill edits and backlog items, or scan recent merged PRs for recurring bugs to turn into tests, lint rules, or REVIEW.md lines.
disable-model-invocation: true
---

# Reflect

Mine the active conversation for durable, decision-changing learnings and route approved changes into skill edits, description tuning, or structural backlog items. Also supports periodic PR-history reflection to stop the same bugs from slipping through twice.

## When to invoke

Invoke when the user asks to reflect or runs `/reflect`.

- **Session mode (default):** mine the active conversation. If the conversation is trivial, off-topic, or already covered by skills followed cleanly, say so and report zero accepted learnings. One-offs are not learnings.
- **PR-history mode:** when the user asks to mine PR history (for example `/reflect prs [N]` or "stop the same bugs from getting through twice"), run the PR-history flow below instead of session reflection.

## PR-history mode

1. Use `gh` (read-only) to inspect review comments, follow-up fix PRs, and reverts across the last 50 merged PRs (or the user-specified count).
2. Read existing CI checks, lint config, and `REVIEW.md` (if present) so you do not propose duplicates.
3. Group failure modes and keep only problems that appeared in **at least two merged PRs** and are not yet caught automatically.
4. For each recurring problem, propose the strongest cheap mechanism, preferring executable checks over prose:
   - a regression, property, or differential test
   - a lint rule or CI check
   - one concrete line in `REVIEW.md` (only when static checks cannot catch it)
5. Present the list with linked PR numbers, the proposed target, and the draft change, then wait for explicit approval before editing any file. Zero recurring patterns is a valid outcome.

## Session mode process

### 1. Run a single holistic review

Read [`references/rubric.md`](references/rubric.md) and review the current conversation in one holistic pass across all three lenses (Judgment & workflow, Tooling & agent self-sufficiency, Divergent & second-order).

- Apply every acceptance criterion in `references/rubric.md`, including the structural-mechanism check (route script/lint/runtime-enforceable rules to Backlog) and the already-covered check (read each candidate target skill before accepting a body edit).
- Zero accepted items is a valid outcome. Do not pad findings to meet a quota.

### 2. Optional fresh-context reviewer

Default to the single pass above. Only when the session is very long or confirmation bias is a real concern, spawn **one** fresh-context reviewer subagent (via `dispatch` or the harness's sub-agent tool):

- Pass `references/rubric.md` plus a concise session digest or transcript path.
- Keep the reviewer read-only on repository files (allow read-only lookup tools if the session referenced external tickets, threads, or traces).
- Merge its output with your pass before presenting to the user; convergent findings carry higher confidence.

### 3. Present and wait for approval

Present the full **Accepted / Rejected / Backlog** output to the user and wait for explicit approval before editing any skill.

Skill changes affect every future session. Do not auto-apply. The user may approve a subset, edit proposals, or redirect routings.

### 4. Apply approved changes

Follow each approved item's routing:

- **Trivial existing-skill edit** (a one-line bullet, tightened sentence, or corrected fact): edit the target skill directly.
- **Substantive existing-skill edit** (new section, pattern table, >~10 lines), **`tune description: <skill path>`**, or **`new skill: <kebab-name>`**: read `../writing-for-agents/SKILL.md` and `../writing-for-agents/SKILL-MECHANICS.md` first, then apply the edit or draft the skill following their guidance (context pointers, information hierarchy, pruning, invocation mechanics).
- **Validation**: if the repo provides a skill validator script or check, run it on every touched skill before finishing.
- **Backlog items**: report them clearly in the output and summary. Only file them to an issue tracker if the user asks or a project convention specifies one.

### 5. Summarize

Short list, no preamble:

- **Edits applied**: `<skill path>` — what changed (one line each).
- **New skills created**: `<skill path>` — one line each (if any).
- **Backlog**: `<pattern>` -> `<suggested mechanism>` (include tracker link if filed).
- **Dropped**: one line per rejected finding + reason.
