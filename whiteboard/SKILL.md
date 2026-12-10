---
name: whiteboard
description: Keep customer-facing work whiteboard-able. Draw the board before any code, stop at every board change for the user's call and reason, and defend it cold before the PR. Start with `/skill:whiteboard <task>`, or `/skill:whiteboard defend <PR>` for work built without a board.
disable-model-invocation: true
---

# Whiteboard

Mitchell Hashimoto's [whiteboard defense](https://x.com/mitchellh/status/2100249348345057389): for any customer-facing system you ship, you can explain how it works and defend your decisions with the code closed. He asks four questions: why X instead of Y, what happens if this actor behaves maliciously, what data structure you used and why, and where it fails. He later added that the real defense happens in person with no devices.

This skill gets the user ready for that. It keeps the design small enough to draw, keeps the user making every architecture call in their own words, and checks with a cold defense before the PR that it stuck. Unlike `grilling`, checkpoints lay out options without recommendations before the user decides.

## State

All state lives under `EXPLAIN_THIS_HOME` (default `~/.explain-this/`), shared with the `explain-this` skill. Never write any of it into the repo. Three names used throughout:

- **`<work>`** is `<owner>-<repo>/<branch>`, with any `/` in the branch name replaced by `-`.
- **`<title>`** is `<owner>/<repo>#<n> <PR title>`, or `<owner>/<repo>@<branch> <the board's heading>` before a PR exists.
- **`<scripts>`** is the absolute path of `../explain-this/scripts` (sibling dependency on the `explain-this` skill for `sm2.ts` and `scan-signals.ts`), resolved from this skill's directory. Run its scripts with `node`.

Where things live:

- **The board:** `boards/<work>.md`. Format in [`references/board.md`](references/board.md).
- **Sealed rubrics:** `defenses/<work>.md`, written before the defense asks anything.
- **Cards:** the explain-this deck, through `<scripts>/sm2.ts`.

## Entry points

- **New work:** run steps 1 to 4 in order.
- **`defend <PR or branch>`** for work built without a board: step 1, then step 4.
- **"show the board"**: print the board file. During a defense, wait until the debrief: the board holds the answers.

## 1. Scope gate

Customer-facing is the default. The work is a **PoC** when the user, the PR title, or its labels say spike, PoC, demo, or experiment. Branch names are not evidence: a spike-named base branch can carry customer-facing work. Work rebuilt from a spike is customer-facing.

State the call in one line ("Customer-facing: board and defense apply" or "PoC: no board, no defense"). If PoC signals are present or scope is ambiguous, pause for the user to confirm or override (and for a PoC, stop here). Otherwise — on a clear customer-facing task — proceed directly to step 2 (or step 4 for `defend`) so the user can correct the call in their next reply without an extra confirmation round-trip.

## 2. Draw the board

Read [`references/board.md`](references/board.md). Explore the code the work will touch: finding facts is your job, never the user's. Draft the board from facts only: the boxes and arrows that exist today and what the task requires. Each design choice the task opens becomes a **checkpoint** (format below) instead of something you fill in, so every decision on the board carries the user's reason, not yours. Present the facts and the checkpoints together.

Done when the user approves the board and the board file is written with `approved:` set to today's date.

## 3. Build inside the board

The board is the contract for the whole build. Before any edit that makes a **board change**, stop and raise a checkpoint. A board change is any of these:

- adding, removing, splitting, or merging a box, or moving a job between boxes
- a new arrow: a new caller, dependency, network call, queue, or external service
- choosing or changing a data structure, its key, its owner, or its lifetime
- moving a trust boundary: new untrusted input, a new privilege, a new secret
- changing what a customer sees when something fails, or how it recovers
- choosing between two designs where a reviewer would ask "why X instead of Y?"

Work inside a box goes ahead without asking: naming, helpers, refactors, tests, and fixes that keep the board's behavior.

### Checkpoint format

```
**Checkpoint D<n>: <the decision, as a question>**
Board change: <which box, arrow, structure, boundary, or failure>
- **A. <option>**: what it costs, how it fails
- **B. <option>**: what it costs, how it fails
Your call, and why in a line?
```

Lay out the options without a recommendation, then wait. Batch checkpoints that don't depend on each other into one message. Then:

- Record the choice and the user's reason **verbatim** under Decisions, update the diagram and sections it touches, and continue.
- When the user asks for your view, give it after they have seen the options, and still record their reason.
- When the user says "you pick", record the decision as **agent's call**. The defense asks about agent's calls first.
- When a checkpoint would push the board past its size limit (board.md), include splitting the work as one of the options.

### Drift sweep

At the end of every turn that edited code, compare what changed since the last sweep against the board. Each board change with no Decisions entry becomes a retroactive checkpoint: name what the code now does, show the alternative, and ask. Where the code and the board disagree, raise it; change neither side on your own.

Done when the tests pass and a sweep over `git diff <base>...HEAD` finds no unrecorded board changes.

## 4. Defend, then open the PR

When the user asks to ship or open a PR, or says "defend", read [`references/defend.md`](references/defend.md) and run the defense before `gh pr create`. When the user skips it, log the skip. The artifact is `<title>` lowercased, with each run of characters other than a-z and 0-9 replaced by `-` and any `-` at either end removed. That's the same key the cards' grades use:

```bash
echo '{"artifact":"<slug of title>","card":"defense","tags":[],"result":"skip","mode":"inline"}' \
  | node <scripts>/scan-signals.ts log
```

When the debrief says "Close gaps first", ask the user whether to open the PR now or after another defense, and wait for the answer.

When there is a board, put its PR summary (board.md) into the PR body, at creation or with `gh pr edit --body-file`. A `defend` run on work without a board has no summary to add.

Done when the defense ran to its debrief or its skip is logged, and, when there is a board, the PR body has its Whiteboard section.
