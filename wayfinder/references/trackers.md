# Wayfinder Trackers

Use this spec when the repo does not provide its own tracker doc with a "Wayfinding operations" section. Pick **GitHub Issues** for GitHub-hosted repos with `gh` available; otherwise use the **`local-markdown`** fallback.

---

## 1. GitHub Issues (`gh`)

### Labels

- Map issue: `wayfinder:map`
- Ticket issues: one of `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling`, `wayfinder:task`

Create any missing labels once:

```bash
gh label create wayfinder:map --color 1d76db --description "Wayfinder map issue"
gh label create wayfinder:research --color 5319e7 --description "Wayfinder research ticket (AFK)"
gh label create wayfinder:prototype --color fbca04 --description "Wayfinder prototype ticket (HITL)"
gh label create wayfinder:grilling --color 0e8a16 --description "Wayfinder grilling ticket (HITL)"
gh label create wayfinder:task --color d93f0b --description "Wayfinder task ticket"
```

### Map & child tickets (parent/child linking)

Create the map issue with `wayfinder:map`, then create each ticket with its `wayfinder:<type>` label:

```bash
gh issue create --title "<Map title>" --label wayfinder:map --body-file map.md
gh issue create --title "<Ticket title>" --label wayfinder:grilling --body-file ticket.md
```

Link each ticket as a **native sub-issue** of the map (via GitHub GraphQL `addSubIssue` or `gh api` sub-issues endpoint). If the repo does not have sub-issues enabled, fall back to a shared scoping label `wayfinder:map-<map-number>` on every child ticket.

### Blocking edges

Wire dependencies in a **second pass** (after ticket numbers/IDs exist) using GitHub's native issue dependency relationship (`addBlockedBy` via GraphQL / `gh api`), so blocked state renders visually in the GitHub UI.

Only if native issue dependencies are unavailable on the repo, fall back to a top-of-body convention:

```markdown
Blocked by: #12, #15
```

### Assignee claims

Claim a ticket **first**, before starting work:

```bash
gh issue edit <ticket-number> --add-assignee @me
```

An open ticket with no assignees is unclaimed.

### Frontier query

The **frontier** is every child ticket of the map that is:

1. `state == OPEN`
2. Unassigned (`assignees` empty)
3. Unblocked (every blocking issue has `state == CLOSED`)

Fetch open child issues (via the map's sub-issues GraphQL query, or `gh issue list --state open --label wayfinder:map-<map-number> --json number,title,assignees,labels,body`), then filter to unassigned issues whose blockers are all closed.

### Resolution

1. Post the answer as a comment: `gh issue comment <ticket-number> --body-file resolution.md`
2. Close the ticket: `gh issue close <ticket-number>`
3. Update the map issue body: append `- [<Ticket title>](<ticket-url>): <one-line gist>` under `## Decisions so far` (or under `## Out of scope` if ruled out).

---

## 2. Local Markdown (`local-markdown` fallback)

Use when there is no issue tracker (non-code efforts, offline work, or local-only repos).

### Directory layout

```text
.wayfinder/
├── map.md                 # The map body (Destination, Notes, Decisions so far, Not yet specified, Out of scope)
├── tickets/
│   └── <slug>.md          # One file per ticket (kebab-case slug)
└── research/              # Optional: findings saved for non-git / non-code efforts
    └── <slug>.md
```

If a workspace hosts multiple maps, scope each under `.wayfinder/<map-slug>/`.

### Ticket format (`.wayfinder/tickets/<slug>.md`)

```markdown
---
title: <Human-readable ticket name>
status: open               # open | closed
type: grilling             # research | prototype | grilling | task
mode: hitl                 # hitl | afk
blocked_by: []             # list of ticket slugs, e.g. [auth-provider, token-format]
assignee: ""               # empty when unclaimed; dev or session identifier when claimed
---

## Question

<the decision or investigation this ticket resolves>
```

### Operations

- **Parent/child linking:** Every `.md` file in `.wayfinder/tickets/` is a child of `.wayfinder/map.md`.
- **Blocking edges:** List prerequisite ticket slugs in `blocked_by` during the second pass. A ticket is unblocked when every slug in `blocked_by` has `status: closed`.
- **Claiming:** Set `assignee` to the active user/session before starting work. `status: open` with an empty `assignee` means unclaimed.
- **Frontier query:** Scan `.wayfinder/tickets/*.md` and select tickets where `status` is `open`, `assignee` is empty, and every ticket in `blocked_by` has `status: closed`.
- **Resolution:** Append a `## Resolution` section to the ticket file, set `status: closed` in frontmatter, and append `- [<title>](tickets/<slug>.md): <one-line gist>` to `.wayfinder/map.md` under `## Decisions so far` (or `## Out of scope` if ruled out).
