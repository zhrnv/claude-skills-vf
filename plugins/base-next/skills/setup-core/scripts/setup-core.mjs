// Creates a client project with only the core of base-next: clones the base at the commit the core data was made
// from, links it to the base without push, deletes what is not core and applies the cuts. Never pushes.
// Usage: node setup-core.mjs --base=<base-next url or path> --dir=<new folder> [--repo=<client repo url>]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const USAGE =
  "Usage: node setup-core.mjs --base=<base-next url or path> --dir=<new folder> [--repo=<client repo url>]";
// Marks the base commit the client started from: later base updates merge on top of it
const BASE_ORIGIN_TAG = "base-origin";

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const core = JSON.parse(
  fs.readFileSync(path.join(scriptsDir, "core.json"), "utf8"),
);
const patchFile = path.join(scriptsDir, "core.patch");

const option = (name) =>
  process.argv
    .slice(2)
    .find((arg) => arg.startsWith(`--${name}=`))
    ?.slice(name.length + 3);
const base = option("base");
const dir = option("dir") && path.resolve(option("dir"));
const repo = option("repo");

const fail = (message) => {
  console.error(`setup-core: ${message}`);
  process.exit(1);
};
if (!base || !dir) fail(USAGE);
if (fs.existsSync(dir) && fs.readdirSync(dir).length)
  fail(`${dir} already exists and is not empty: pick a new folder`);
if (dir.split(path.sep).includes("base-next"))
  fail(
    `${dir} is inside a base-next folder, the template of every client: pick a folder outside it`,
  );

// [locale] and (site) in the paths are names, not patterns
const gitEnv = { ...process.env, GIT_LITERAL_PATHSPECS: "1" };
const git = (args, cwd = dir) =>
  execFileSync("git", args, {
    cwd,
    env: gitEnv,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
    maxBuffer: 64 * 1024 * 1024,
  });

try {
  git(
    ["clone", "-q", "--no-tags", "--branch", "main", base, dir],
    process.cwd(),
  );
  try {
    git(["cat-file", "-e", `${core.commit}^{commit}`]);
  } catch {
    fail(
      `the base has no commit ${core.commit.slice(0, 8)}: the core data of this skill was made from another base. ${dir} was cloned and left as is.`,
    );
  }
  git(["reset", "-q", "--hard", core.commit]);
  // A clone of a local path copies the tags even with --no-tags
  const copiedTags = git(["tag", "--list"]).split("\n").filter(Boolean);
  if (copiedTags.length) git(["tag", "--delete", ...copiedTags]);
  git(["remote", "rename", "origin", "base"]);
  // Without these, a plain "git pull" on main merges the base and a "git push base" sends client code to it
  git(["branch", "--unset-upstream"]);
  git(["remote", "set-url", "--push", "base", "no-push"]);
  if (repo) git(["remote", "add", "origin", repo]);
  git(["tag", BASE_ORIGIN_TAG]);

  const missing = core.keep.filter(
    (keepPath) => !fs.existsSync(path.join(dir, keepPath)),
  );
  if (missing.length)
    fail(`core.json does not match the base, missing: ${missing.join(", ")}`);
  const keep = new Set(core.keep);
  const isKept = (file) =>
    file
      .split("/")
      .some((_, index, parts) => keep.has(parts.slice(0, index + 1).join("/")));
  const tracked = git(["ls-files", "-z", "--", "src", "public"])
    .split("\0")
    .filter(Boolean);
  const notCore = tracked.filter((file) => !isKept(file));
  const listFile = path.join(os.tmpdir(), `setup-core-${process.pid}.txt`);
  fs.writeFileSync(listFile, notCore.join("\0"));
  try {
    git([
      "rm",
      "-q",
      `--pathspec-from-file=${listFile}`,
      "--pathspec-file-nul",
    ]);
  } finally {
    fs.rmSync(listFile, { force: true });
  }

  // Git on Windows (core.autocrlf) may turn the patch into CRLF when it downloads the plugin; git's own
  // "diff --git" headers never hold a CR, so a CR there means the whole file was converted
  const rawPatch = fs.readFileSync(patchFile, "utf8");
  const patchText = /^diff --git .*\r$/m.test(rawPatch) ? rawPatch.replace(/\r\n/g, "\n") : rawPatch;
  const lfPatchFile = path.join(os.tmpdir(), `setup-core-${process.pid}.patch`);
  fs.writeFileSync(lfPatchFile, patchText);
  let cutFiles;
  try {
    // The patch goes to the index first: it has the base's line endings, the working tree may have CRLF
    git(["apply", "--cached", "--whitespace=nowarn", lfPatchFile]);
    cutFiles = git(["apply", "--numstat", lfPatchFile])
      .split("\n")
      .filter(Boolean)
      .map((line) => line.split("\t")[2]);
  } finally {
    fs.rmSync(lfPatchFile, { force: true });
  }
  git(["checkout-index", "-f", "--", ...cutFiles]);

  for (const name of core.env.files) {
    const envFile = path.join(dir, name);
    if (!fs.existsSync(envFile)) continue;
    const text = fs.readFileSync(envFile, "utf8");
    const eol = text.includes("\r\n") ? "\r\n" : "\n";
    const lines = text
      .split(/\r?\n/)
      .filter((line) => !core.env.drop.includes(line.split("=")[0]));
    for (const key of core.env.false) {
      const at = lines.findIndex((line) => line.startsWith(`${key}=`));
      if (at >= 0) lines[at] = `${key}=false`;
      else {
        while (lines.at(-1) === "") lines.pop();
        lines.push(`${key}=false`, "");
      }
    }
    fs.writeFileSync(envFile, lines.join(eol));
  }

  console.log(`setup-core: ${dir}`);
  console.log(
    `  base at ${core.commit.slice(0, 8)} (${core.date}), tag ${BASE_ORIGIN_TAG}, push to base off${repo ? `, origin ${repo}` : ""}`,
  );
  console.log(
    `  ${notCore.length} files deleted, ${cutFiles.length} files cut, .env flags set`,
  );
  console.log("  next: npm ci, then npx tsc --noEmit");
} catch (error) {
  fail(error.message.split("\n")[0]);
}
