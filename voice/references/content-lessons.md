# Content Lessons

Append-only for new lessons, newest first; existing entries may be sharpened
in place, never removed. Read at draft time alongside `voice-tone.md` —
lessons are constraints, same category as the voice ceilings. Written only from
Nick's hand-off feedback, never auto-derived from slopcheck output. Before
appending, check this file and `voice-tone.md`: if the new lesson restates an
existing entry or prohibition, sharpen the existing entry in place instead of
duplicating it.

Entry format:

```markdown
## YYYY-MM-DD — <post slug or working title>
- **Lesson:** <one sentence, imperative, checkable against a future draft>
- **Evidence:** <what Nick said or changed, quoted or paraphrased>
```

---

## 2026-12-10 — voice-skill (cadence and punctuation tells)
- **Lesson:** Keep connected thoughts in normal multi-sentence paragraphs (no choppy 1-2 sentence staccato bursts or single-line mic-drops) and default to plain periods and commas (avoid em dashes, semicolons, and mid-sentence colons in short messages; keep em dashes rare, around ~1-2 per 1,000 words, in long-form).
- **Evidence:** Nick: "When trying to pass text as mine the biggest indicator i hear that they think it's Ai-generated is the paragraph sentence cadence (short paragraphs) and punctuation, btw."

## 2026-11-04 — fruit-fly-code-review (social launch posts)
- **Lesson:** Social promo posts (X, LinkedIn) are not flat drafts: lead with a hook worth clicking, and fun, snark, or edge is welcome. The facts still need sources and the feelings still have to be Nick's.
- **Evidence:** Nick on the first round of release-post drafts: "I want it to be compelling to click on. It can be fun, a little snarky, edgy, whatever, to do that."

## 2026-08-23 — inside-the-harness (Pangram retest)
- **Lesson:** Restyling generated prose cannot make it read human — raise the verbatim-Nick fraction or hand the span to Nick to retype.
- **Evidence:** Nick: "this post scores like 90% AI-written." Pangram scored the de-telled post 91% AI; the segments it called human were exactly his verbatim Slack quotes. `slopcheck.ts --source` measured the prose 97% generated against his raw material. Outcome: the arrangement-first redraft (33% verbatim, interview answers as skeleton) scored 14% AI on Nick's Pangram retest, before his retype pass.

## 2026-08-10 — inside-the-harness (the founding incident)
- **Lesson:** Never write Nick's inner life — every mental-state sentence is his verbatim words or a `[NICK: ...]` marker.
- **Evidence:** A shipped post claimed inner states at 5.84 per 1,000 words against his corpus mean of 0.97; nine interiority claims, one sourced. Readers called it AI slop and the skill was rewritten around the failure.
