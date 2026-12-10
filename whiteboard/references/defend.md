# The defense

Four questions, one per Mitchell question type, answered **cold**: from memory, in the user's own words, with no code, PR, or agent help. Each answer is graded against a rubric that was sealed before the first question, with every point pinned to `path:start-end` at the head commit. Grading never rewards confidence: a fluent answer that contradicts the code is a miss.

| Tag | Question type |
|---|---|
| `decision` | Why did you do X instead of Y? |
| `adversary` | What happens if this actor behaves maliciously? |
| `data` | What data structure did you use here, and why? |
| `failure` | Where does this fail? |

## 1. Gather

- **PR:** `gh pr view <n> --json number,title,url,headRefOid,baseRefName,body` and `gh pr diff <n>`.
- **Branch:** `git diff <base>...HEAD`, with head = `git rev-parse HEAD`. `<base>` is the board's `base:`, or else the default branch from `gh repo view --json defaultBranchRef`.
- Read the code around the diff and its callers at the head commit, not just the changed lines. In a stack, read neighboring PRs only where behavior crosses into them.
- Read the board, if one exists.

Done when you know the head SHA, the absolute path of the local clone, and each load-bearing point's location in code.

## 2. Pick the questions

One question per tag. Draw candidates in this order:

1. Decisions marked **agent's call**.
2. Decisions with the user's recorded reason.
3. Load-bearing code the board doesn't mention, which is drift.

Phrase each question around behavior, with no file paths, symbol names, or line numbers. Give each one **probe**: a concrete prediction the user has to make, such as two concurrent callers, a dependency that dies halfway through, a retry, or one assumption changed. Predictions are harder to bluff than descriptions.

## 3. Seal the rubric

Write the rubric to `$EXPLAIN_THIS_HOME/defenses/<work>.md` before asking anything (`<work>`, `<title>` and `<scripts>` are defined in SKILL.md's State section). For each question:

- **Hit:** numbered points, each with `path:start-end` at the head SHA, plus the probe's answer.
- **Partial:** which subset counts.
- **Miss:** the likely wrong answers.
- **Recorded reason:** the user's words from the board, when the question comes from a decision.

The code is the evidence. A claim from the PR body or the board counts only once the code confirms it. When the code contradicts the board, note it as a finding.

End the file with one line naming where a cold answer is most likely to slip.

Done when every hit point has an anchor you opened and read at the head commit.

## 4. Ask cold

Ask one question, wait for the answer, then ask its probe. Between questions, acknowledge only ("Got it.") and move on: no grades, hints, or code facts until the debrief, so later answers stay cold.

"I don't know" is a good answer: it is graded `miss`, and the debrief calls it a gap rather than an error. When the user says they looked at the code, or asks the agent for help mid-question, that question is graded `miss`.

`skip` passes a question. Log it, and still add its card in step 7 without grading it, so it comes up in the next review:

```bash
echo '{"artifact":"<slug of title>","card":"<card id>","tags":["<tag>"],"result":"skip","mode":"inline"}' \
  | node <scripts>/scan-signals.ts log
```

## 5. Grade

When the host can run a sub-agent, give one a fresh context with only the sealed rubric file, the user's answers verbatim, and read access to the clone at the head SHA, and have it grade. Otherwise, grade yourself strictly against the sealed file.

- **Hit:** every hit point and the probe, with nothing invented.
- **Partial:** the core point is right, but a secondary point or the probe is missing.
- **Miss:** the core point is missing, or any claim contradicts the code, however confidently it was stated.

When torn between two grades, pick the lower one. When an answer contradicts the user's own recorded reason, flag it as **drift from D<n>**: either they forgot, or the code moved away from the decision.

## 6. Debrief

- **Verdict:** "Ready to defend" when every question was answered and none is a miss, otherwise "Close gaps first".
- **Per question:** the grade, what the user said, and what the code does, with `path:line`. Explain each gap from a different angle than the rubric's wording.
- **Findings:** real bugs, or contradictions between the code and the board, that the answers or the rubric turned up. Report them. Edit code only when the user asks.

When the user disputes a grade and the code backs them, regrade. When the question itself was wrong, say so, and leave it out of the deck.

## 7. Cards

Add each question that held up to the deck. Then record its grade, which schedules the card and logs the signal (skipped questions are added but not graded):

```bash
echo '<card json>' | node <scripts>/sm2.ts add
node <scripts>/sm2.ts grade <id> <hit|partial|miss> --mode inline
```

```json
{
  "id": "wb_<work, with / replaced by _>_<tag>",
  "artifact": {"title": "<title>", "source": "<PR url, or the branch URL before a PR exists>", "explained": "<YYYY-MM-DD>"},
  "question": "<question> Probe: <probe>",
  "answer": "<the hit points with their anchors, and the probe's answer>",
  "type": "defense",
  "tags": ["<decision|adversary|data|failure>"],
  "defense": {
    "repo": "<absolute path of the clone>",
    "commit": "<head SHA>",
    "anchors": [{"path": "<repo-relative path>", "start": 248, "end": 256}]
  }
}
```

On a repeat defense of the same work, add a `_v<n>` suffix to any id already in the deck.

The anchors are the hit points' anchors. `add` reads each one at the commit and refuses anchors that aren't there, and it stores those lines so `sm2.ts stale` can check them later. Keep each anchor to the lines the answer depends on, not the whole file.

## Stale cards

`sm2.ts stale [--ref <ref>]` marks a defense card stale when its anchored lines no longer appear, in order, in the file on the ref (default `origin/HEAD`). Run `git -C <repo> fetch` first to compare against current main. Code that only moved or was re-indented still counts as the same code, and squash merges work. Cards whose files aren't on the ref yet (an unmerged PR) are skipped with a warning; once they've been seen there, a deleted or renamed file makes them stale. For each stale card:

1. Re-read the anchored code at the ref.
2. Write a new question and rubric with the same tag, anchored at the ref's commit.
3. Add it as a new card with a `_v<n>` suffix on the id. The stale card stays in the deck as history.
4. Ask it cold like any review card.
