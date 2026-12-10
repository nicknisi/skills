# The board

The board is what the user would draw at a real whiteboard: the boxes, the arrows, and an answer to each of Mitchell's four questions. It is short on purpose. A design that can't fit on it can't be defended from memory.

## Size limit

- **Purpose** is one sentence about what changes for the customer.
- **At most 7 boxes**, counting the new or changed parts plus the neighbors they talk to. Each box has one job in a few words.
- **Every arrow is labeled** with what crosses it (a request, an event, a token, a row).
- **Each of the four questions has an answer** on the board: Decisions (why X instead of Y), Trust (malicious actors), State (data structures), Failure (where it fails).

When the work needs more than this, split it into pieces that each get their own board, for example one per PR in a stack.

## File format

Write it to `$EXPLAIN_THIS_HOME/boards/<work>.md` (`<work>` is defined in SKILL.md's State section):

````markdown
---
repo: <owner>/<repo>
branch: <branch>
base: <base branch>
approved: <YYYY-MM-DD, or draft>
updated: <YYYY-MM-DD>
---

# <title>

**Purpose:** <one sentence: what changes for the customer>

## Diagram

```mermaid
flowchart LR
  client[CI workload] -- ID token --> exchange[Token exchange]
  exchange -- trusts for client --> trusts[(Trust store)]
```

## Boxes

- **<Box>**: <its one job>. <module or file, once it exists>

## State

- <what is stored>, in <where>, keyed by <key>, lives <how long>. (D<n>)

## Trust

- Untrusted input enters at <where>. <Who> could <attack>; stopped by <what>. (D<n>)

## Failure

- When <dependency or condition> fails, the customer sees <what>; recovery is <what>. (D<n>)

## Decisions

- **D1.** <X> instead of <Y>. Why: "<the user's words, verbatim>". <YYYY-MM-DD>
- **D2.** <X> instead of <Y>. **Agent's call.** <YYYY-MM-DD>

## Open

- <what is unproven, untested, or still waiting on someone else's answer>
````

Cross-reference Decisions from State, Trust, and Failure with `(D<n>)`, so each answer points at the choice behind it.

## PR summary

At PR time, add this section to the PR body. Keep it under about 40 lines.

````markdown
## Whiteboard

<the purpose sentence>

```mermaid
<the diagram>
```

**Decisions**
- D1. <X> instead of <Y>: <the user's reason>
- D2. <X> instead of <Y>: agent's call

**Trust:** <one line per trust bullet>
**Failure:** <one line per failure bullet>
**Open:** <the open items, or "none">
````

Copy the user's reasons as written. Agent's calls stay labeled as agent's calls.
