#!/usr/bin/env node
// SM-2 spaced-repetition algorithm (P.A. Wozniak, SuperMemo) — zero-dep implementation.
// sm2.ts — SM-2 spaced-repetition scheduling for the explain-this skill.
// Zero dependencies. Runs under both `bun sm2.ts` and `node sm2.ts` (Node 22+
// native type-stripping). Erasable TypeScript syntax only.

import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import * as os from "node:os";
import * as process from "node:process";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type GradeResult = "hit" | "partial" | "miss";
type Mode = "inline" | "review";
type CardType = "recall" | "transfer" | "explain-back" | "defense";
type Status = "active" | "retired" | "suspended" | "stale";

interface Artifact {
  title: string;
  source: string;
  explained: string;
}

interface CardState {
  interval_days: number;
  ease: number;
  due: string;
  reps: number;
  lapses: number;
}

interface HistoryEntry {
  ts: string;
  result: GradeResult;
  mode: Mode;
}

// Where a defense card's answer lives in code: line ranges at a fixed commit.
interface Anchor {
  path: string;
  start: number;
  end: number;
  lines?: string[]; // filled by `add`: the anchored lines at `commit`
}

interface Defense {
  repo: string; // absolute path to a local clone
  commit: string; // the commit the anchors' line numbers refer to
  anchors: Anchor[];
  seen?: boolean; // set once every anchor has been found on the stale ref
}

interface Card {
  id: string;
  artifact: Artifact;
  question: string;
  answer: string;
  type: CardType;
  tags: string[];
  state: CardState;
  history: HistoryEntry[];
  status: Status;
  defense?: Defense;
}

interface Signal {
  ts: string;
  artifact: string;
  card: string;
  tags: string[];
  result: GradeResult;
  mode: Mode;
  excluded: boolean;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TAG_VOCAB: string[] = [
  "terminology",
  "mechanism",
  "derivation",
  "transfer",
  "big-picture",
  // defense cards (whiteboard skill): Mitchell Hashimoto's four question types
  "decision",
  "adversary",
  "data",
  "failure",
];
const RESULTS: string[] = ["hit", "partial", "miss"];
const MODES: string[] = ["inline", "review"];
const CARD_TYPES: string[] = ["recall", "transfer", "explain-back", "defense"];

const USAGE = `explain-this sm2 — SM-2 spaced-repetition scheduling

Usage:
  sm2.ts due [--limit N]                     List active cards due today (default limit 8)
  sm2.ts grade <card-id> <hit|partial|miss> [--mode inline|review]
                                             Grade a card, reschedule, log a signal
  sm2.ts add                                 Read one card JSON from stdin and store it
  sm2.ts stats                               Print counts as JSON
  sm2.ts stale [--ref REF]                   Mark defense cards stale when their anchored
                                             code no longer appears on REF (default
                                             origin/HEAD); prints each newly stale card
  sm2.ts --help                              Show this help

Data directory: $EXPLAIN_THIS_HOME or ~/.explain-this
All list output is JSON, one object per line, on stdout.`;

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

function dataHome(): string {
  const env = process.env.EXPLAIN_THIS_HOME;
  if (env && env.length > 0) return env;
  return path.join(os.homedir(), ".explain-this");
}

function cardsPath(): string {
  return path.join(dataHome(), "memory", "cards.jsonl");
}

function signalsPath(): string {
  return path.join(dataHome(), "memory", "signals.jsonl");
}

// ---------------------------------------------------------------------------
// Dates (local)
// ---------------------------------------------------------------------------

function parseLocal(s: string): Date {
  const parts = s.split("-").map((x) => Number(x));
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function fmtLocal(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function today(): string {
  return fmtLocal(new Date());
}

function addDays(base: string, n: number): string {
  const dt = parseLocal(base);
  dt.setDate(dt.getDate() + n);
  return fmtLocal(dt);
}

function nowIso(): string {
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// IO helpers
// ---------------------------------------------------------------------------

function ensureDir(filePath: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function readJsonl(filePath: string): unknown[] {
  let raw: string;
  try {
    raw = fs.readFileSync(filePath, "utf8");
  } catch {
    return [];
  }
  const out: unknown[] = [];
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length === 0) continue;
    try {
      out.push(JSON.parse(trimmed));
    } catch {
      fail(`corrupt JSONL line in ${filePath}: ${trimmed.slice(0, 80)}`);
    }
  }
  return out;
}

function readCards(): Card[] {
  return readJsonl(cardsPath()) as Card[];
}

function writeCardsAtomic(cards: Card[]): void {
  const target = cardsPath();
  ensureDir(target);
  const body =
    cards.map((c) => JSON.stringify(c)).join("\n") +
    (cards.length > 0 ? "\n" : "");
  const tmp = `${target}.tmp-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tmp, body);
  fs.renameSync(tmp, target);
}

function appendSignal(sig: Signal): void {
  const target = signalsPath();
  ensureDir(target);
  fs.appendFileSync(target, JSON.stringify(sig) + "\n");
}

function readStdin(): string {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function fail(msg: string): never {
  process.stderr.write(`error: ${msg}\n`);
  process.exit(1);
}

function warn(msg: string): void {
  process.stderr.write(`warning: ${msg}\n`);
}

function warnUnknownTags(tags: string[]): void {
  if (!Array.isArray(tags)) return;
  for (const t of tags) {
    if (!TAG_VOCAB.includes(t)) warn(`unknown tag: ${t}`);
  }
}

// ---------------------------------------------------------------------------
// Arg parsing
// ---------------------------------------------------------------------------

interface ParsedArgs {
  pos: string[];
  flags: Record<string, string>;
  error?: string;
}

function parseArgs(rest: string[], valueFlags: string[]): ParsedArgs {
  const pos: string[] = [];
  const flags: Record<string, string> = {};
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a.startsWith("--")) {
      if (!valueFlags.includes(a)) return { pos, flags, error: `unknown flag: ${a}` };
      const v = rest[i + 1];
      if (v === undefined || v.startsWith("--")) {
        return { pos, flags, error: `missing value for ${a}` };
      }
      flags[a] = v;
      i++;
    } else {
      pos.push(a);
    }
  }
  return { pos, flags };
}

function intFlag(flags: Record<string, string>, name: string, def: number): number {
  const raw = flags[name];
  if (raw === undefined) return def;
  const n = Number(raw);
  if (!Number.isInteger(n)) fail(`${name} must be an integer, got: ${raw}`);
  return n;
}

// ---------------------------------------------------------------------------
// SM-2 core
// ---------------------------------------------------------------------------

function qOf(result: GradeResult): number {
  if (result === "hit") return 5;
  if (result === "partial") return 3;
  return 2;
}

function applyGrade(card: Card, result: GradeResult, mode: Mode): void {
  const q = qOf(result);
  const st = card.state;

  if (q >= 3) {
    st.reps += 1;
    if (st.reps === 1) st.interval_days = 1;
    else if (st.reps === 2) st.interval_days = 4;
    else st.interval_days = Math.round(st.interval_days * st.ease);
  } else {
    st.reps = 0;
    st.interval_days = 1;
    st.lapses += 1;
  }

  // Ease update (uses q). Floor at 1.3. Interval above used the pre-update ease.
  const ef = st.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  st.ease = Math.max(1.3, ef);

  st.due = addDays(today(), st.interval_days);
  if (st.interval_days > 120) card.status = "retired";

  card.history.push({ ts: nowIso(), result, mode });
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

function cmdDue(rest: string[]): void {
  const parsed = parseArgs(rest, ["--limit"]);
  if (parsed.error) fail(parsed.error);
  if (parsed.pos.length > 0) fail(`unexpected argument: ${parsed.pos[0]}`);
  const limit = intFlag(parsed.flags, "--limit", 8);
  if (limit < 0) fail("--limit must be >= 0");

  const t = today();
  const due = readCards()
    .filter((c) => c.status === "active" && c.state.due <= t)
    .sort((a, b) => (a.state.due < b.state.due ? -1 : a.state.due > b.state.due ? 1 : 0));

  for (const c of due.slice(0, limit)) {
    process.stdout.write(JSON.stringify(c) + "\n");
  }
}

function cmdGrade(rest: string[]): void {
  const parsed = parseArgs(rest, ["--mode"]);
  if (parsed.error) fail(parsed.error);
  if (parsed.pos.length !== 2) {
    fail("usage: sm2.ts grade <card-id> <hit|partial|miss> [--mode inline|review]");
  }
  const cardId = parsed.pos[0];
  const result = parsed.pos[1];
  if (!RESULTS.includes(result)) fail(`invalid result: ${result} (hit|partial|miss)`);
  const mode = parsed.flags["--mode"] ?? "review";
  if (!MODES.includes(mode)) fail(`invalid mode: ${mode} (inline|review)`);

  const cards = readCards();
  const idx = cards.findIndex((c) => c.id === cardId);
  if (idx < 0) fail(`no such card: ${cardId}`);

  const card = cards[idx];
  applyGrade(card, result as GradeResult, mode as Mode);

  writeCardsAtomic(cards);

  const sig: Signal = {
    ts: nowIso(),
    artifact: slug(card.artifact && card.artifact.title ? card.artifact.title : card.id),
    card: card.id,
    tags: Array.isArray(card.tags) ? card.tags : [],
    result: result as GradeResult,
    mode: mode as Mode,
    excluded: false,
  };
  appendSignal(sig);

  process.stdout.write(JSON.stringify(card) + "\n");
}

function cmdAdd(): void {
  const raw = readStdin().trim();
  if (raw.length === 0) fail("add: no JSON on stdin");
  let obj: Partial<Card>;
  try {
    obj = JSON.parse(raw) as Partial<Card>;
  } catch {
    fail("add: stdin is not valid JSON");
  }

  const required = ["id", "question", "answer", "type", "tags"];
  for (const key of required) {
    const v = (obj as Record<string, unknown>)[key];
    if (v === undefined || v === null || v === "") fail(`add: missing required field: ${key}`);
  }
  if (!Array.isArray(obj.tags)) fail("add: tags must be an array");
  if (typeof obj.type !== "string" || !CARD_TYPES.includes(obj.type)) {
    fail(`add: invalid type: ${String(obj.type)} (recall|transfer|explain-back|defense)`);
  }
  warnUnknownTags(obj.tags);
  if (obj.type === "defense") prepareDefense(obj.defense);

  const cards = readCards();
  if (cards.some((c) => c.id === obj.id)) fail(`add: duplicate id: ${obj.id}`);

  const t = today();
  const card: Card = {
    id: obj.id as string,
    artifact:
      obj.artifact && typeof obj.artifact === "object"
        ? (obj.artifact as Artifact)
        : { title: "", source: "", explained: t },
    question: obj.question as string,
    answer: obj.answer as string,
    type: obj.type as CardType,
    tags: obj.tags as string[],
    state:
      obj.state && typeof obj.state === "object"
        ? (obj.state as CardState)
        : { interval_days: 0, ease: 2.5, due: t, reps: 0, lapses: 0 },
    history: Array.isArray(obj.history) ? (obj.history as HistoryEntry[]) : [],
    status: typeof obj.status === "string" ? (obj.status as Status) : "active",
  };
  if (obj.defense) card.defense = obj.defense;

  cards.push(card);
  writeCardsAtomic(cards);
  process.stdout.write(JSON.stringify(card) + "\n");
}

function cmdStats(rest: string[]): void {
  if (rest.length > 0) fail(`unexpected argument: ${rest[0]}`);
  const cards = readCards();
  const t = today();
  let active = 0;
  let retired = 0;
  let suspended = 0;
  let stale = 0;
  let dueToday = 0;
  for (const c of cards) {
    if (c.status === "active") active++;
    else if (c.status === "retired") retired++;
    else if (c.status === "suspended") suspended++;
    else if (c.status === "stale") stale++;
    if (c.status === "active" && c.state && c.state.due <= t) dueToday++;
  }
  process.stdout.write(
    JSON.stringify({
      total: cards.length,
      active,
      retired,
      suspended,
      stale,
      due_today: dueToday,
    }) + "\n",
  );
}

function git(repo: string, args: string[]): { ok: boolean; out: string; err: string } {
  const r = spawnSync("git", ["-C", repo, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const err = (r.stderr || r.error?.message || "git failed").trim().split("\n")[0];
  return { ok: r.status === 0, out: r.stdout ?? "", err };
}

// Validates a defense card and snapshots each anchor's lines at its commit, so
// staleness is judged by content: line numbers shift and squash merges drop
// the commit, but the code the answer depends on either survives or doesn't.
function prepareDefense(d: unknown): void {
  const def = d as Partial<Defense> | undefined;
  if (!def || typeof def !== "object") fail("add: defense cards need a defense object");
  if (typeof def.repo !== "string" || !path.isAbsolute(def.repo)) {
    fail("add: defense.repo must be an absolute path");
  }
  if (typeof def.commit !== "string" || def.commit === "") fail("add: defense.commit is required");
  if (!Array.isArray(def.anchors) || def.anchors.length === 0) {
    fail("add: defense.anchors must be a non-empty array");
  }
  for (const a of def.anchors) {
    if (
      !a ||
      typeof a.path !== "string" ||
      !Number.isInteger(a.start) ||
      !Number.isInteger(a.end) ||
      a.start < 1 ||
      a.end < a.start
    ) {
      fail(`add: bad anchor: ${JSON.stringify(a)} (need path, 1 <= start <= end)`);
    }
    const file = git(def.repo, ["show", `${def.commit}:${a.path}`]);
    if (!file.ok) fail(`add: can't read ${a.path} at ${def.commit}: ${file.err}`);
    const lines = file.out.split("\n");
    if (a.end > lines.length) fail(`add: anchor ${a.path}:${a.start}-${a.end} is past the end of the file`);
    a.lines = lines.slice(a.start - 1, a.end);
  }
}

// Whether `block` appears as consecutive lines of `text`, ignoring indentation.
function containsBlock(text: string, block: string[]): boolean {
  const hay = text.split("\n").map((l) => l.trim());
  const needle = block.map((l) => l.trim());
  for (let i = 0; i + needle.length <= hay.length; i++) {
    if (needle.every((l, k) => hay[i + k] === l)) return true;
  }
  return false;
}

function cmdStale(rest: string[]): void {
  const parsed = parseArgs(rest, ["--ref"]);
  if (parsed.error) fail(parsed.error);
  if (parsed.pos.length > 0) fail(`unexpected argument: ${parsed.pos[0]}`);
  const ref = parsed.flags["--ref"] ?? "origin/HEAD";

  const cards = readCards();
  const newlyStale: Card[] = [];
  let changed = false;
  for (const card of cards) {
    const d = card.defense;
    if (card.type !== "defense" || !d) continue;
    // Retired cards count too: you knew the old code, not the new one.
    if (card.status !== "active" && card.status !== "retired") continue;

    if (!git(d.repo, ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]).ok) {
      warn(`stale: skipping ${card.id}: can't resolve ${ref} in ${d.repo}`);
      continue;
    }
    let stale = false;
    let pending = false;
    for (const a of d.anchors) {
      const file = git(d.repo, ["show", `${ref}:${a.path}`]);
      if (!file.ok) {
        // Before the work lands on ref the file may not exist there yet; once
        // it has been seen there, a missing file means it was moved or deleted.
        if (d.seen) stale = true;
        else pending = true;
        break;
      }
      if (!containsBlock(file.out, a.lines ?? [])) {
        stale = true;
        break;
      }
    }
    if (stale) {
      card.status = "stale";
      newlyStale.push(card);
      changed = true;
    } else if (pending) {
      warn(`stale: skipping ${card.id}: its files are not on ${ref} yet`);
    } else if (!d.seen) {
      d.seen = true;
      changed = true;
    }
  }

  if (changed) writeCardsAtomic(cards);
  for (const c of newlyStale) process.stdout.write(JSON.stringify(c) + "\n");
}

// ---------------------------------------------------------------------------
// Entry
// ---------------------------------------------------------------------------

function main(): void {
  const argv = process.argv.slice(2);
  const cmd = argv[0];
  const rest = argv.slice(1);

  if (cmd === "--help" || cmd === "-h" || cmd === undefined) {
    process.stdout.write(USAGE + "\n");
    process.exit(0);
  }

  switch (cmd) {
    case "due":
      cmdDue(rest);
      break;
    case "grade":
      cmdGrade(rest);
      break;
    case "add":
      cmdAdd();
      break;
    case "stats":
      cmdStats(rest);
      break;
    case "stale":
      cmdStale(rest);
      break;
    default:
      fail(`unknown command: ${cmd} (due|grade|add|stats|stale)`);
  }
}

main();
