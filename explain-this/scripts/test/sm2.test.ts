import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const sm2 = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "sm2.ts");
const gitEnv = { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" };
const twenty = () => Array.from({ length: 20 }, (_, i) => `  line ${i + 1}`);

// A repo on `main` with f.ts, a deck home, and helpers to commit and run sm2.
function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sm2-"));
  const repo = path.join(dir, "repo");
  fs.mkdirSync(repo);
  const git = (...args: string[]) => {
    const r = spawnSync("git", ["-C", repo, ...args], { encoding: "utf8", env: gitEnv });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  const commit = (file: string, lines: string[] | null) => {
    if (lines === null) fs.rmSync(path.join(repo, file));
    else fs.writeFileSync(path.join(repo, file), lines.join("\n") + "\n");
    git("add", "-A");
    git("commit", "-qm", "c");
    return git("rev-parse", "HEAD");
  };
  const run = (args: string[], input?: string) =>
    spawnSync(process.execPath, [sm2, ...args], { encoding: "utf8", input, env: { ...process.env, EXPLAIN_THIS_HOME: path.join(dir, "home") } });
  const addCard = (sha: string, anchor = { path: "f.ts", start: 5, end: 8 }) =>
    run(["add"], JSON.stringify({ id: "wb_t_1_failure", question: "q", answer: "a", type: "defense", tags: ["failure"], defense: { repo, commit: sha, anchors: [anchor] } }));
  git("init", "-q", "-b", "main");
  return { repo, git, commit, run, addCard };
}

// A card anchored to f.ts:5-8 on main.
function anchored() {
  const s = setup();
  const lines = twenty();
  const sha = s.commit("f.ts", lines);
  assert.equal(s.addCard(sha).status, 0);
  const edit = (mutate: (ls: string[]) => void) => {
    mutate(lines);
    s.commit("f.ts", lines);
  };
  return { ...s, edit };
}

const stale = (run: ReturnType<typeof setup>["run"], ref = "main") => run(["stale", "--ref", ref]);

test("add rejects a defense card without anchors", () => {
  const { run } = setup();
  const r = run(["add"], JSON.stringify({ id: "x", question: "q", answer: "a", type: "defense", tags: ["data"], defense: { repo: "/tmp", commit: "abc", anchors: [] } }));
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /anchors/);
});

test("add rejects anchors that are not in the code", () => {
  const { commit, addCard } = setup();
  const sha = commit("f.ts", twenty());
  assert.match(addCard(sha, { path: "f.ts", start: 18, end: 40 }).stderr, /past the end/);
  assert.match(addCard(sha, { path: "nope.ts", start: 1, end: 2 }).stderr, /can't read nope\.ts/);
});

test("a change outside the anchored lines leaves the card alone", () => {
  const { run, edit } = anchored();
  edit((ls) => { ls[14] = "changed 15"; });
  const r = stale(run);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, "");
});

test("anchored lines that only moved or were re-indented leave the card alone", () => {
  const { run, edit } = anchored();
  edit((ls) => { ls.splice(0, 0, "new 1", "new 2", "new 3"); for (let i = 7; i <= 10; i++) ls[i] = ls[i].trim(); });
  assert.equal(stale(run).stdout, "");
});

test("a change inside the anchored lines marks the card stale and takes it out of due", () => {
  const { run, edit } = anchored();
  edit((ls) => { ls[5] = "changed 6"; });
  assert.equal(JSON.parse(stale(run).stdout).status, "stale");
  assert.equal(run(["due"]).stdout, "");
  assert.equal(JSON.parse(run(["stats"]).stdout).stale, 1);
  assert.equal(stale(run).stdout, "", "already stale cards are not printed again");
});

test("an insertion inside the anchored lines marks the card stale", () => {
  const { run, edit } = anchored();
  edit((ls) => { ls.splice(6, 0, "inserted after 6"); });
  assert.equal(JSON.parse(stale(run).stdout).id, "wb_t_1_failure");
});

test("an unmerged PR waits, a squash merge counts as shipped, and a later delete is stale", () => {
  const { git, commit, run, addCard } = setup();
  commit("f.ts", twenty());
  git("checkout", "-qb", "feature");
  const g = ["export const a = 1;", "export const b = 2;", "export const c = 3;"];
  const prHead = commit("g.ts", g);
  assert.equal(addCard(prHead, { path: "g.ts", start: 1, end: 3 }).status, 0);
  git("checkout", "-q", "main");

  const waiting = stale(run);
  assert.equal(waiting.stdout, "");
  assert.match(waiting.stderr, /not on main yet/);

  commit("g.ts", g); // a squash merge: same content, different commit
  const shipped = stale(run);
  assert.equal(shipped.stdout, "");
  assert.doesNotMatch(shipped.stderr, /skipping/);

  commit("g.ts", null);
  assert.equal(JSON.parse(stale(run).stdout).status, "stale");
});

test("a ref git can't resolve warns and marks nothing", () => {
  const { run } = anchored();
  const r = stale(run, "no-such-ref");
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
  assert.match(r.stderr, /can't resolve no-such-ref/);
  assert.equal(JSON.parse(run(["stats"]).stdout).active, 1);
});
