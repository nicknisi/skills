# Blog Post Output Template

## File Format

Posts are written in Markdown (`.md`) or MDX (`.mdx`).

## Frontmatter

Every post must include YAML frontmatter at the top:

```yaml
---
title: 'Post Title Here'
pubDate: YYYY-MM-DD
description: 'A 1-2 sentence summary for SEO and social sharing.'
tags:
  - tag1
  - tag2
---
```

### Required Fields

- **title** (string): The post title
- **pubDate** (date): Publication date in `YYYY-MM-DD` format
- **tags** (string[]): Array of topic tags

### Optional Fields

- **description** (string): 1-2 sentence summary for SEO and social cards
- **permalink** (string): Custom URL slug (defaults to filename if omitted)
- **draft** (boolean): Set `true` to hide from published listings
- **external** (string): URL if this is a link post pointing to external content
- **post** (string, URL): Canonical URL if cross-posted elsewhere
- **hero** (object): Hero image config
  - **img** (image path): Path to hero image
  - **alt** (string): Alt text for the hero image
  - **darkOverlay** (boolean): Whether to apply a dark overlay on the hero

For a typical post, use `title`, `pubDate`, `tags`, and `description`. Add other fields only when relevant.

## Length and Structure

See `SKILL.md` (steps 1 and 5): length is source-proportional, and structure follows the chronology or argument already in the raw material rather than a fixed skeleton or word-count target.
