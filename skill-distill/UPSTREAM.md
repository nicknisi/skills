# Upstream

This folder is vendored from https://github.com/sybil-solutions/skill-distill.

- Commit: `4c3b307096aea36ecd6cffddf52d1b415cf63d68`
- License: MIT, see [`LICENSE`](./LICENSE) in this folder.

The files are copied from upstream's `skills/skill-distill/`, plus the root `LICENSE`. They are unchanged except for the local patches below.

## Local patches

- `SKILL.md`: the `description` value is wrapped in single quotes. Upstream's unquoted value contains `looping: write`, which is invalid YAML, so pi's skill loader couldn't parse the frontmatter and skipped the skill. The text itself is unchanged.
- `scripts/capture_web.py`: without `--start`, upstream serves the folder with `python -m http.server`, which follows symlinks. A link like `host -> /` would let the page under test read any file the user can read. The script now runs its own static server (`--serve-static`, still bound to 127.0.0.1) that returns 404 for any path whose real location is outside the served folder. `--start` is unchanged.

## Refreshing

1. Clone upstream and check out the new commit.
2. Re-copy `skills/skill-distill/` into this folder and the root `LICENSE` to `LICENSE`, keeping file modes (`cp -Rp`).
3. Reapply each local patch above, or drop it from this list if upstream has fixed it.
4. Update the commit SHA above.
