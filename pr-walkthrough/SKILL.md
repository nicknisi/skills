---
name: pr-walkthrough
description: Generate a self-contained static interactive 4-view D3 walkthrough of a pull request for reviewer orientation (not a code review).
disable-model-invocation: true
---

# PR Walkthrough

Create a local static HTML/CSS/JavaScript walkthrough that orients a reviewer to a pull request across four interactive D3 views. This skill is for **orientation, not code review**—do not invent review findings or approve/request-changes verdicts; frame areas of interest neutrally unless they already appear in PR discussion.

Resolve `<skill-dir>` relative to this `SKILL.md`'s directory when invoking helper scripts.

## Output & Runtime

Write a self-contained site at `.pr-walkthrough/index.html` (or a repo-ignored temp directory), loadable directly via `file://` with no dev server, bundler, or `fetch()` calls.

Use `<skill-dir>/scripts/d3_canvas_runtime.py` rather than hand-writing D3 boilerplate. It already provides the dark theme, typography, graph palette, pinned D3 `7.9.0` CDN loader, zoom/pan/fit controls, search, keyboard shortcuts, guided tour state, and detail panel (including optional node `figures`).

```bash
python3 <skill-dir>/scripts/d3_canvas_runtime.py --template --data graph.json > .pr-walkthrough/index.html
# Also available: --css, --runtime, --sample-data
```

## Four Views & Scaling

Every walkthrough contains exactly four view IDs—each with its own nodes and deliberate teaching-order `tour`:

1. **`system-overview` (PR-agnostic architectural cards, `#c0872a`)**: Standalone orientation to the touched subsystem as it exists in the codebase, readable without the PR open. Present as larger expanded cards (`width: 340–360`, `height: 180–220`, `summaryLines: 5–7`) with paragraph-length summaries and `edges: []`. **Hard rule:** never mention the PR or attach `files`, `comments`, PR diff links, screenshots, specs, or implementation deltas here.
2. **`data-flow` (directed graph, `#34895c`)**: How inputs, state, events, requests, or outputs move through the changed system—from trigger/spec intent through state owners and transformations to persisted or rendered results.
3. **`code-dependency` (directed graph, `#2e5d9e`)**: Ownership seams and dependency direction—from entry points and public interfaces through domain/controller/view boundaries to lower-level modules and tests.
4. **`user-action` (directed graph, `#754dac`)**: The user-visible path—starting from the surface/trigger, through the action handler, to visible feedback, loading, and error states.

Every non-overview graph must use directed edges with source-to-target relationship labels (arrowheads render automatically). Keep start nodes left/top and dependencies right/down.

**Scale proportionally to PR size**—never pad a small PR to fill the canvas:

| PR size | Heuristic | Nodes/cards per view | Tour steps | Notes |
| --- | --- | --- | --- | --- |
| Tiny | ~1 file or <75 lines | 2–3 | 1–2 | Fold missing specs, comments, or visuals into terse notes on existing nodes. |
| Small | 1–3 files or <250 lines | 3–4 | 2–4 | Compact layout readable without panning; 1-sentence summaries. |
| Medium | ~250–800 lines | 4–7 | 4–7 | Include a node only if it teaches a distinct concept. |
| Large | Multi-subsystem / new arch | 5–12 | 5–12 | Separate nodes for specs, review hotspots, and architectural risks. |

## Workflow

### 1. Gather PR context & full codebase architecture

Identify the PR or base branch and collect the diff and review discussion (both human and agent comments):

```bash
gh pr view --json baseRefName,headRefName,title,body,url,state,reviewRequests,reviews,files
# Fallback when no PR exists:
git symbolic-ref --short refs/remotes/origin/HEAD

git --no-pager diff --stat <base>...HEAD
git --no-pager diff --name-status <base>...HEAD
git --no-pager log --oneline <base>..HEAD
git --no-pager diff <base>...HEAD

# Existing PR review discussion (when a GitHub PR exists):
gh pr view --json comments,reviews,reviewThreads
gh api repos/:owner/:repo/pulls/<pr_number>/comments --paginate
gh api repos/:owner/:repo/issues/<pr_number>/comments --paginate
```

Do not build the walkthrough from the diff alone. Read the full current versions of key changed files and nearby unchanged modules (imports, callers, types, state owners, tests) so `system-overview` reflects real subsystem architecture and the directed graphs explain how the change fits.

Identify PR-changed specs directly from the diff (e.g., `specs/`, `PRODUCT.md`, `TECH.md`). Treat them as intent and the code diff as implementation; label any unchanged neighboring spec as external context. If no specs changed, note that explicitly. Surface spec/code mismatches and connect tests to the nodes they validate.

### 2. Collect local visual assets

Check the PR body, comments, linked issues, changed image/SVG/fixture files, and any Figma links (using Figma MCP/export if available) for screenshots or mocks that clarify behavior. Save external images under `.pr-walkthrough/assets/` and reference them via relative paths—or embed as `data:image/...` URIs. Never hotlink remote `http(s)://` images.

### 3. Build GitHub PR diff links

When a PR URL is known, link every changed file reference to the PR's **Files changed** tab using the lowercase hex SHA-256 of the file path (as listed in the PR / `b/<path>`):

```text
<pr_url>/files#diff-<sha256_of_path>
<pr_url>/files#diff-<sha256_of_path>R<new_line>   # right / new side
<pr_url>/files#diff-<sha256_of_path>L<old_line>   # left / old side
```

Generate hashes programmatically (e.g., `hashlib.sha256(path.encode()).hexdigest()`), never by hand.

### 4. Author graph JSON & generate HTML

Build `graph.json` matching the inline `window.PR_WALKTHROUGH_D3_DATA` schema:

```json
{
  "meta": {
    "title": "PR title",
    "prUrl": "https://github.com/owner/repo/pull/123",
    "baseRef": "main",
    "headRef": "feature-branch",
    "summary": "Concise summary of what the PR accomplishes."
  },
  "graphs": [
    {
      "id": "data-flow",
      "label": "Data flow graph",
      "color": "#34895c",
      "summary": "How state and outputs move through the change.",
      "nodes": [
        {
          "id": "intent",
          "title": "Intent",
          "kind": "input",
          "x": -220,
          "y": 0,
          "summary": "Short on-canvas summary.",
          "details": ["Evidence-grounded explanation for the detail panel."],
          "figures": [
            { "src": "assets/before-after.png", "alt": "UI comparison", "caption": "Optional caption." }
          ],
          "files": [{ "path": "src/example.ts", "url": "<github_diff_url>", "note": "Optional note" }],
          "comments": [{ "author": "reviewer", "body": "Existing discussion.", "url": "<comment_url>" }],
          "links": [{ "label": "PR", "url": "<pr_url>" }]
        }
      ],
      "edges": [{ "source": "intent", "target": "state", "label": "flows into" }],
      "tour": [{ "nodeId": "intent", "title": "Start with intent", "body": "Why this point matters." }]
    }
  ]
}
```

`figures` is optional; each entry supports `{ src, alt, caption }` where `src` must be a relative local path or `data:image/` URI. De-emphasize boilerplate, generated files, and mechanical renames; avoid repeating the same explanation across views.

Generate the HTML with `<skill-dir>/scripts/d3_canvas_runtime.py --template --data graph.json > .pr-walkthrough/index.html`.

### 5. Validate before reporting ready

Treat the generated HTML as generated code and validate it with:

```bash
python3 <skill-dir>/scripts/validate_d3_canvas.py --html .pr-walkthrough/index.html --require-browser
```

This checks the pinned D3 runtime, absence of `fetch()`, all 4 required graphs, `system-overview` PR-agnosticism, absence of remote image hotlinks, directed edges/arrows, tour integrity, and live browser rendering. If validation fails, fix and regenerate. If a browser-capable environment is genuinely unavailable, run without `--require-browser` and explicitly report canvas rendering as **unverified**.

### 6. Optional public publishing (Cloudflare Pages)

Keep artifacts local and untracked by default. If the user explicitly asks for a public URL after validation passes, use Cloudflare Pages Direct Upload with a parameterized `<pages-project>`:

```bash
npx wrangler login
npx wrangler pages project create <pages-project> --production-branch main
npx wrangler pages deploy .pr-walkthrough \
  --project-name <pages-project> \
  --branch pr-<pr-number>-$(git rev-parse --short HEAD) \
  --commit-dirty=true
```

Use `--branch main` for a stable production URL (`https://<pages-project>.pages.dev`); branch previews use `https://pr-<pr-number>-<sha>.<pages-project>.pages.dev` (newly created projects may take a moment to provision preview TLS).

**Safety boundary:** never publish private code or sensitive PR context to a public URL unless the user explicitly accepts that exposure—use protected hosting, Cloudflare Access, or a local `file://` URL instead. Do not commit generated walkthrough HTML unless explicitly asked.

## Final Response

Report:
- Generated walkthrough path and `file://` URL.
- Base branch, head branch / PR title, and GitHub PR URL used for diff links.
- Whether PR-changed specs and existing review comments were found and included.
- Validation result (including whether browser rendering was verified or unverified).
- Public Cloudflare Pages URL (if published) and any caveats.
