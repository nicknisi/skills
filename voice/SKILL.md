---
name: voice
description: Rewrite any text (email, Slack, PR, docs, notes, social post, or draft) in Nick Nisi's voice. Use when asked to rewrite something in Nick's voice or make copy sound like him.
---

# Nick Nisi's Voice

Single source of truth for writing and rewriting in Nick Nisi's voice. Used standalone to rewrite existing text, notes, or drafts, and loaded by [`content-machine`](../content-machine/SKILL.md) during long-form drafting.

For full blog posts or conference talks built from scratch out of logs, research, and interviews, use `/skill:content-machine` (it delegates all voice rules here).

## Before rewriting

1. Read [`references/voice-tone.md`](references/voice-tone.md) for Nick's stance, measured ceilings, interiority rule, and prohibitions.
2. Read [`references/content-lessons.md`](references/content-lessons.md) for active lessons from Nick's past feedback.
3. For long-form pieces (articles, essays, talk prose) when his blog posts (`src/content/posts/`) are reachable in the workspace, read 1-2 recent posts in full and match their cadence rather than relying only on rules.

## Match the medium

Apply the same core stance (show the receipt, low ceremony, peer-to-peer) while calibrating energy to the format:

- **Work and technical prose (Slack, email, PRs, RFCs, docs, notes):** direct, conversational, low ceremony. Put the key point first, use concrete tool names, commands, mechanisms, and numbers, and leave flat ground rather than making every sentence do rhetorical work. Keep the output proportional to the format (do not inflate a two-line Slack reply into three paragraphs).
- **Social and launch posts (X, LinkedIn, release announcements):** per `references/content-lessons.md`, do not flatten these. Lead with a hook worth clicking; fun, snark, or edge is welcome. Keep every fact real and every opinion or feeling strictly Nick's.
- **Long-form drafts (blog posts, newsletters, talks):** treat Nick's own phrasing as primary material and arrange or lightly tighten it instead of paraphrasing it away. Follow every ceiling in `references/voice-tone.md` (most sections end on information, descriptive headers, no stacked endings, no sustained metaphors).

## Rewrite rules

- **Never invent facts or inner life.** Do not fabricate numbers, claims, or mental states (what Nick felt, assumed, realized, or feared). If the input already states his reaction or opinion, keep it plainly; if the piece clearly needs his personal take and the input does not supply it, insert a `[NICK: ...]` marker or note the gap instead of inventing one.
- **Preserve his verbatim phrasing when editing his own words.** When working from Nick's dictation, notes, or rough draft, tighten structure and mechanics rather than swapping his words for freshly composed synonyms.
- **Say what it does, not how it feels.** Cut abstract metaphor nouns (`substrate`, `wedge`, `vector`, `nexus`, `flywheel`, `ratchet`, `paradigm`, `surface` as metaphor), puffery (`pivotal`, `groundbreaking`, `testament`), filler (`in order to`, `it is important to note`), and narrator emceeing (`now watch what happened next`). Prefer active voice and concrete mechanisms.
- **Watch paragraph cadence and punctuation (top AI tells).** Keep connected thoughts together in normal multi-sentence paragraphs rather than chopping prose into short 1-2 sentence staccato bursts or dramatic one-liners. Default to plain periods and commas: avoid em dashes, semicolons, and mid-sentence colons in short messages (Slack, email, PRs, social), and keep em dashes rare (~1-2 per 1,000 words) in long-form.
- **Keep natural slack.** Ceilings work in both directions. Leave uneven sentence lengths, mild hedges, and ordinary informative sentences instead of polishing every line into a punchline.
- **Skip throat-clearing and summary tails.** Start on the point and stop when the point is made.

## Delivery and feedback

Return the rewritten text directly with no meta-commentary, unless you need to call out `[NICK: ...]` gaps or unsourced claims in the input.

If Nick replies with durable voice feedback ("never do X again"), append a concise entry to `references/content-lessons.md` (or sharpen an existing rule in `references/voice-tone.md` if it already covers the same ground so constraints stay in one place).
