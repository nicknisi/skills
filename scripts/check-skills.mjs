#!/usr/bin/env node
// Lightweight hygiene check for skills in this repo.
// Verifies frontmatter name/dir parity, description budgets, relative markdown
// links, absence of known broken harness fossils, and docs/README.md catalog sync.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const IGNORE_DIRS = new Set(['.git', '.pi', '.venv', 'node_modules', 'docs', 'scripts', '__pycache__']);
const MAX_MODEL_INVOKED_DESC = 450;

const FOSSIL_PATTERNS = [
  { re: /\$\{CLAUDE_PLUGIN_ROOT\}/, label: '${CLAUDE_PLUGIN_ROOT}' },
  { re: /\bcall the Skill tool\b/i, label: 'call the Skill tool' },
  { re: /\busing WebFetch\b/, label: 'using WebFetch' },
  { re: /\bdemos\/sites\.json\b/, label: 'demos/sites.json' },
  { re: /hitl-loop\.template\.sh/, label: 'hitl-loop.template.sh' },
  { re: /\.\.\/grill\/SKILL\.md/, label: '../grill/SKILL.md (directory is grilling/)' },
  { re: /\/skill:orc\b/, label: '/skill:orc (renamed to orchestrate)' },
  { re: /\bshow-me-your-work\b/, label: 'show-me-your-work' },
  { re: /\btighten-prose\b/, label: 'tighten-prose' },
  { re: /\bcreate-verification-skill\b/, label: 'create-verification-skill (removed)' },
];

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const fields = {};
  let key = null;
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) {
      key = kv[1];
      let val = kv[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (/^[>|]-?$/.test(val)) val = '';
      fields[key] = val;
    } else if (key && /^\s+/.test(line)) {
      fields[key] = `${fields[key] ? fields[key] + ' ' : ''}${line.trim()}`.trim();
    }
  }
  return fields;
}

function walkMarkdown(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name) || entry.isSymbolicLink()) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMarkdown(full));
    else if (entry.isFile() && entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

const errors = [];
const skillDirs = fs
  .readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !IGNORE_DIRS.has(d.name))
  .map((d) => d.name)
  .filter((d) => fs.existsSync(path.join(ROOT, d, 'SKILL.md')))
  .sort();

let modelInvokedCount = 0;
let modelInvokedChars = 0;
let userInvokedCount = 0;

for (const dir of skillDirs) {
  const skillPath = path.join(ROOT, dir, 'SKILL.md');
  const text = fs.readFileSync(skillPath, 'utf8');
  const fm = parseFrontmatter(text);
  if (!fm) {
    errors.push(`${dir}/SKILL.md: missing YAML frontmatter`);
    continue;
  }
  if (fm.name !== dir) {
    errors.push(`${dir}/SKILL.md: frontmatter name "${fm.name}" does not match directory "${dir}"`);
  }
  if (!fm.description) {
    errors.push(`${dir}/SKILL.md: missing frontmatter description`);
  }
  const disabled = String(fm['disable-model-invocation'] || '').toLowerCase() === 'true';
  if (disabled) {
    userInvokedCount++;
  } else {
    modelInvokedCount++;
    modelInvokedChars += (fm.description || '').length;
    if ((fm.description || '').length > MAX_MODEL_INVOKED_DESC) {
      errors.push(
        `${dir}/SKILL.md: model-invoked description is ${fm.description.length} chars (limit ${MAX_MODEL_INVOKED_DESC})`,
      );
    }
  }

  for (const mdFile of walkMarkdown(path.join(ROOT, dir))) {
    const rel = path.relative(ROOT, mdFile);
    const md = fs.readFileSync(mdFile, 'utf8');
    // Check relative markdown links outside fenced and inline code
    const stripped = md.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]+`/g, '');
    for (const m of stripped.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
      const target = m[1];
      if (/^(https?:|mailto:|#)/i.test(target) || target.startsWith('/') || target.includes('{') || target.includes('<')) {
        continue;
      }
      const resolved = path.resolve(path.dirname(mdFile), target);
      if (resolved.startsWith(ROOT) && !fs.existsSync(resolved)) {
        errors.push(`${rel}: broken relative link "${target}"`);
      }
    }
    for (const { re, label } of FOSSIL_PATTERNS) {
      if (re.test(md)) {
        errors.push(`${rel}: contains forbidden fossil "${label}"`);
      }
    }
  }
}

// Verify docs/README.md catalog matches skill directories
const readme = fs.readFileSync(path.join(ROOT, 'docs', 'README.md'), 'utf8');
const catalogNames = new Set([...readme.matchAll(/^\|\s+\*\*([a-z0-9-]+)\*\*\s+\|/gm)].map((m) => m[1]));
for (const dir of skillDirs) {
  if (!catalogNames.has(dir)) errors.push(`docs/README.md: missing catalog entry for "${dir}"`);
}
for (const name of catalogNames) {
  if (!skillDirs.includes(name)) errors.push(`docs/README.md: catalog entry "${name}" has no matching skill directory`);
}

console.log(
  `Checked ${skillDirs.length} skills (model-invoked: ${modelInvokedCount} / ${modelInvokedChars} chars, user-invoked: ${userInvokedCount}).`,
);
if (errors.length > 0) {
  console.error(`\nFound ${errors.length} issue(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log('All checks passed.');
