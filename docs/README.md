# Skills

A collection of [pi](https://pi.dev) and Claude Code skills: modular guidance and deterministic helpers for specific kinds of work. Each skill lives in its own directory with a `SKILL.md` file plus any sibling references, templates, workflows, or scripts it needs.

## What is a skill?

A skill defines:

- **Invocation mode**: either **model-invoked** (keeps a short `description` in always-loaded context so the agent can trigger it autonomously) or **user-invoked** (`disable-model-invocation: true`, paying zero ambient context load and invoked explicitly via `/skill:<name>`).
- **Goals, invariants, and completion criteria**: domain knowledge, quality bars, and verifiable "done" conditions that the model would not know on its own.
- **Progressive disclosure**: concise top-level instructions pointing to sibling `references/` files loaded only on branches that need them.
- **Deterministic helpers** (when useful): scripts in `scripts/` that handle repeatable parsing, validation, model checking, or rendering so the model focuses on judgment.

See [`writing-for-agents/SKILL.md`](../writing-for-agents/SKILL.md) and [`writing-for-agents/SKILL-MECHANICS.md`](../writing-for-agents/SKILL-MECHANICS.md) for the repo's authoring principles.

## Skill catalog

### Model-invoked (6)

Always visible to the agent so it can reach them autonomously when relevant.

| Skill | Description |
|-------|-------------|
| **diagnosing-bugs** | Diagnosis loop for hard bugs and performance regressions: build a tight, red-capable repro before hypothesizing. |
| **domain-modeling** | Build and sharpen a project's domain model, maintain a glossary-only `CONTEXT.md`, and record lightweight ADRs. |
| **link-reader** | Fetch readable content from non-YouTube URLs: proxy APIs for X/Twitter and Reddit, markdown-first fallback for general web pages. |
| **merge-risk** | Five-dimension PR merge-risk rubric (Alignment, Impact, Verification, Rollback cost, Error detection). |
| **writing-for-agents** | Reference for authoring skills, `AGENTS.md` / `CLAUDE.md`, and agent-consumed docs. |
| **youtube-notes** | Pull YouTube captions and metadata into chapter-aligned notes with clickable timestamps. |

### User-invoked (28)

Set `disable-model-invocation: true` to stay out of always-loaded context; invoke explicitly with `/skill:<name>`.

| Skill | Description |
|-------|-------------|
| **ai-news** | Fetch and curate the last 24 hours of Nick's X/Twitter AI list into an animated HTML artifact. |
| **brag** | Turn the current project codebase into a short, polished Hyperframes launch video. |
| **brainrot** | Turn any topic or dense document into a 9:16 narrated lesson with word-synced captions (neural TTS + browser fallback) and synced 3D parkour. |
| **bro** | Restate the last message in plain human language, with no jargon. |
| **content-machine** | Turn raw notes, logs, and interview answers into flat, provenance-tracked blog and talk drafts in Nick's voice, backed by `scripts/slopcheck.ts`. |
| **create-verification-skill** | Generate a project-local verification skill and feature map that drives an app end-to-end. |
| **eli5** | Explain a topic to a complete novice using a visual-first HTML artifact. |
| **explain-this** | Explain a paper, PDF, article, or codebase for genuine understanding using a learner profile, quizzes, and SM-2 spaced repetition. |
| **fresh-eyes** | One-off first-time-user UX QA: five isolated Chrome personas walk a web app, rank friction, fix chosen issues, and replay to prove it. |
| **grilling** | Stress-test a plan, decision, or idea through design-tree interviews with recommended answers. |
| **handoff** | Compact the current conversation into a handoff document in the OS temp directory for a fresh agent. |
| **llms-visibility** | Make websites, docs, and blogs readable to LLMs and coding agents via `llms.txt`, `.md` routes, `Accept: text/markdown`, `Link` headers, and `Content-Signal`. |
| **orc** | Orchestrate parallel sub-agents from kickoff or mid-task while preserving progress and ownership. |
| **pr-walkthrough** | Generate a self-contained static interactive 4-view D3 walkthrough of a pull request for orientation. |
| **prove-it-works** | Verify completed work against the real artifact (run the feature, inspect direct values and diffs) rather than proxies or self-reports. |
| **prune-tests** | Delete or rewrite tests that guard no public behavior, plus any test-only production helpers. |
| **reflect** | Mine the active conversation for durable learnings and route approved changes into skill edits, description tuning, or structural backlog items. |
| **research** | Dispatch one background agent to investigate a question from primary sources and save a cited Markdown report. |
| **scandinavian-design** | Apply a neutral black-and-white Scandinavian UI system with restrained typography, purposeful imagery, and Playwright verification scripts. |
| **show-me** | Explain the current topic visually with concise diagrams, code-shape sketches, and focused HTML artifacts. |
| **skill-distill** | Distill a successful coding-agent session into an iteratively tested skill for an open-weight student model and harness. |
| **statechart** | Check a TLA+ state model with TLC and draw it as a Mermaid statechart showing shortest paths to invariant violations. |
| **thermo-nuclear-code-review** | Strict structural maintainability review focused on "code judo" simplifications, 1,000-line file limits, and architectural cleanliness. |
| **triage** | Move issues and external PRs through a triage state machine, verify claims, grill if needed, and write durable agent briefs. |
| **unslop** | Edit prose to remove AI writing tells and strengthen voice. |
| **wayfinder** | Plan multi-session ambiguous work as a shared issue-tracker map of decision tickets resolved one at a time. |
| **whiteboard** | Keep customer-facing engineering work small enough to draw before coding and defend cold before opening a PR. |
| **wizard** | Generate an interactive bash wizard guiding a human through manual provisioning, credentials, or migration steps. |

## Structure

```
skills/
├── <skill-name>/
│   ├── SKILL.md          # Required. Frontmatter `name` must match `<skill-name>`.
│   ├── references/       # Optional. Branch-specific material loaded on demand.
│   └── scripts/          # Optional. Deterministic helpers and validators.
└── scripts/
    └── check-skills.mjs  # Repo hygiene check (`npm run check`).
```

A minimal `SKILL.md` leads with goals, invariants, and verifiable completion criteria rather than rigid step-by-step choreography:

```markdown
---
name: <skill-name>
description: One-line summary of what the skill does.
disable-model-invocation: true
---

# <Title>

State the goal, key invariants, and what only the author knows (audience, quality bar, edge cases).

## Completion criteria

- Concrete, checkable conditions that tell the agent the work is done.
- Link sibling reference files (`references/...`) for branch-specific detail.
```

Omit `disable-model-invocation: true` only when the agent genuinely needs to trigger the skill autonomously, and keep model-invoked descriptions concise (~150-250 chars, one trigger per distinct branch).

## Usage

These skills are packaged for [pi](https://pi.dev). Install the repo directly as a Pi package:

```bash
pi install git:github.com/nicknisi/skills
```

Installing via `pi install` registers all skills from `package.json` and installs shared Node dependencies (`playwright-core`) automatically.

- **Choose which skills load:** run `pi config` (or add a `skills` filter array to the package entry in `~/.pi/agent/settings.json`).
- **Update later:** run `pi update git:github.com/nicknisi/skills` (or `pi update --extensions`).
- **Try without installing:** run `pi -e git:github.com/nicknisi/skills`.

Some skills are also compatible with Claude Code's skill system. If you use them outside Pi, clone the repo into your skills directory and run `npm install` at the repo root for skills that use `playwright-core`.

## Adding a skill

1. Read [`writing-for-agents/SKILL.md`](../writing-for-agents/SKILL.md) and [`writing-for-agents/SKILL-MECHANICS.md`](../writing-for-agents/SKILL-MECHANICS.md).
2. Create `<skill-name>/SKILL.md` with matching frontmatter `name` (default to `disable-model-invocation: true` unless autonomous invocation is needed).
3. Add a row to the catalog above and run `npm run check`.
4. Test the skill on real tasks before committing.

## Attribution

Some skills are original; others are adapted from public repositories or upstream skills:

- **llms-visibility**: adapted from [evilmartians/agent-skills](https://github.com/evilmartians/agent-skills)
- **skill-distill**: vendored/adapted per [`skill-distill/UPSTREAM.md`](../skill-distill/UPSTREAM.md)

When adapting a skill, attribution is preserved inside the skill directory itself.
