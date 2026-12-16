// Brings items of base-next (sections, features) back into a client project made by setup-core.
// Undoes the core cut (core.patch applied in reverse) and restores the files reachable from the chosen sections.
// Usage: node setup-add.mjs --sections=<id,id,...> [--dry-run] | --self-check
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TRY_SUFFIXES = ["", ".ts", ".tsx", ".js", ".jsx", ".scss", ".css", ".json", "/index.ts", "/index.tsx", "/index.js", "/index.scss", "/_index.scss"];
const READABLE = /\.(?:tsx?|jsx?|scss|css)$/;

// Project-relative path a spec points to, or null for packages and anything missing. `has` must be true for files only
const resolveImport = (from, spec, has) => {
  spec = spec.replace(/[?#].*$/, "");
  if (!spec) return null;
  const isStyle = /\.(?:scss|css)$/.test(from);
  const base = spec.startsWith("@/") ? path.posix.join("src", spec.slice(2))
    : spec.startsWith("./") || spec.startsWith("../") ? path.posix.join(path.posix.dirname(from), spec)
    : spec.startsWith("/") ? path.posix.join("public", spec)
    : isStyle ? path.posix.join(path.posix.dirname(from), spec) // Sass tries bare specs next to the file first
    : null;
  if (base === null) return null;
  const partial = path.posix.join(path.posix.dirname(base), `_${path.posix.basename(base)}`);
  return [...TRY_SUFFIXES.map((suffix) => base + suffix), partial, `${partial}.scss`].find(has) ?? null;
};

const importSpecs = (source) => [
  ...[...source.matchAll(/(?:\bfrom\s*|(?<!@)\bimport\s*\(?\s*|\brequire\s*\(\s*|@(?:use|forward)\s+)(["'])(.+?)\1/g)].map((m) => m[2]),
  ...[...source.matchAll(/@import\s+([^;]+)/g)].flatMap((m) => [...m[1].matchAll(/(["'])(.+?)\1/g)].map((q) => q[2])),
  ...[...source.matchAll(/\burl\(\s*(["']?)([^"')]+)\1\s*\)/g)].map((m) => m[2]),
];

// Every file reachable from the seeds; only code and style files are read, but any resolved file is included
const importClosure = (seeds, read, has) => {
  const seen = new Set(seeds);
  const stack = [...seeds];
  while (stack.length) {
    const file = stack.pop();
    if (!READABLE.test(file)) continue;
    for (const spec of importSpecs(read(file))) {
      const target = resolveImport(file, spec, has);
      if (target && !seen.has(target)) {
        seen.add(target);
        stack.push(target);
      }
    }
  }
  return seen;
};

const BASE_TAG = "base-origin";
const ENV_FILES = [".env.development", ".env.preproduction", ".env.production"];
const SITE = "src/app/[locale]/(site)";
const SECTIONS = {
  comunicacao: ["agenda", "noticias", "avisos", "subscricaonewsletter"],
  municipio: ["servicos", "publicacoes", "reunioes", "projetoscofinanciados"],
  territorio: ["pois", "percursos", "turismo"],
  outros: ["pesquisa", "area-reservada", "croa"],
};
const ENV_KEYS = {
  servicos: ["NEXT_PUBLIC_DEFAULT_SERVICES_ENABLED"],
  pesquisa: ["NEXT_PUBLIC_DEFAULT_SEARCH_ENABLED"],
  "area-reservada": ["NEXT_PUBLIC_DEFAULT_AREA_RESERVED_ENABLED", "NEXT_PUBLIC_RECAPTHA_CLIENT_KEY"],
  subscricaonewsletter: ["NEXT_PUBLIC_RECAPTHA_CLIENT_KEY"],
  pois: ["NEXT_PUBLIC_DEFAULT_POIS_ENABLED", "NEXT_PUBLIC_DEFAULT_POIS_MAP_ENABLED"],
};
// git apply --exclude is fnmatch, so `[[]` is a literal `[`
const EXCLUDES = [`${SITE.replace("[", "[[]")}/layout.tsx`, `${SITE.replace("[", "[[]")}/page.tsx`, "src/components/shared/ModulesComposer/*"];

const args = process.argv.slice(2);
if (args.includes("--self-check")) {
  const files = new Set(["src/utils/x.ts", "src/c/index.tsx", "src/s/_tokens.scss", "public/assets/i.svg", "src/a.tsx", "src/b.json"]);
  const has = (p) => files.has(p);
  assert.equal(resolveImport("src/a/b.tsx", "@/utils/x", has), "src/utils/x.ts");
  assert.equal(resolveImport("src/a/b.tsx", "../c", has), "src/c/index.tsx");
  assert.equal(resolveImport("src/s/m.scss", "./tokens", has), "src/s/_tokens.scss");
  assert.equal(resolveImport("src/a.tsx", "/assets/i.svg", has), "public/assets/i.svg");
  assert.equal(resolveImport("src/a.tsx", "react", has), null);
  assert.equal(resolveImport("src/s/m.scss", "tokens", has), "src/s/_tokens.scss");
  assert.equal(resolveImport("src/a.tsx", "tokens", has), null);
  assert.equal(resolveImport("src/a.tsx", "?x", has), null);
  files.add("src/s/f.eot");
  assert.equal(resolveImport("src/s/m.scss", "./f.eot?#iefix", has), "src/s/f.eot");
  assert.deepEqual(importSpecs('@import "a", "b";').sort(), ["a", "b"]);
  assert.deepEqual(importSpecs('import a from "./a";\n@use "../b";\nconst c = import(\'./c\');').sort(), ["../b", "./a", "./c"]);

  const sources = { "src/a.tsx": 'import b from "./b.json"; import c from "./c";', "src/c.tsx": 'import a from "./a";' };
  files.add("src/c.tsx");
  const reads = [];
  const read = (p) => (reads.push(p), sources[p]);
  assert.deepEqual(importClosure(["src/a.tsx"], read, has), new Set(["src/a.tsx", "src/b.json", "src/c.tsx"]));
  assert.deepEqual(reads.sort(), ["src/a.tsx", "src/c.tsx"]);
  process.exit(0);
}

const fail = (message) => {
  console.error(`setup-add: ${message}`);
  process.exit(1);
};
// [locale] and (site) in the paths are names, not patterns
const git = (gitArgs, input) =>
  execFileSync("git", gitArgs, { env: { ...process.env, GIT_LITERAL_PATHSPECS: "1" }, input, stdio: ["pipe", "pipe", "pipe"], maxBuffer: 1 << 30 });
const gitText = (gitArgs, input) => git(gitArgs, input).toString("utf8");
const gitError = (error) => String(error.stderr ?? error.message).trim();

const isDryRun = args.includes("--dry-run");
const sectionsArg = args.find((arg) => arg.startsWith("--sections="));
if (sectionsArg === undefined) fail("Usage: node setup-add.mjs --sections=<id,id,...> [--dry-run]");
const chosen = sectionsArg.slice("--sections=".length).split(",").map((id) => id.trim()).filter(Boolean);
const known = Object.values(SECTIONS).flat();
const unknown = chosen.filter((id) => !known.includes(id));
if (unknown.length) fail(`unknown sections: ${unknown.join(", ")} (valid: ${known.join(", ")})`);

let commit;
try {
  commit = gitText(["rev-parse", `${BASE_TAG}^{commit}`]).trim();
} catch {
  fail(`no ${BASE_TAG} tag here: run this in a client project made by setup-core`);
}
if (gitText(["status", "--porcelain"]).trim()) fail("the working tree is not clean: commit or discard your changes first");

// Undo the core cut, minus the files the core must keep different
const patchFile = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../setup-core/scripts/core.patch");
const applyArgs = ["apply", "-R", ...EXCLUDES.map((glob) => `--exclude=${glob}`)];
try {
  git([...applyArgs, "--check", patchFile]);
} catch (error) {
  // A forward check passing means the patch is already undone (phase 2 ran before)
  let applied = false;
  try {
    git(["apply", ...EXCLUDES.map((glob) => `--exclude=${glob}`), "--check", patchFile]);
    applied = true;
  } catch {}
  if (applied) fail('phase 2 already applied (core.patch already undone): setup-add runs once, right after setup-core; to add a section later restore its folder by hand with `git checkout base-origin -- "src/app/[locale]/(site)/<id>"`');
  fail(`core.patch does not undo cleanly (a file the core cut was changed?):\n${gitError(error)}`);
}

// Files the patch touches (the ones that still exist in the core)
const excluded = new Set(EXCLUDES.map((glob) => glob.replace("[[]", "[")));
const patched = new Set(
  [...fs.readFileSync(patchFile, "utf8").matchAll(/^\+\+\+ b\/(.+)$/gm)].map((m) => m[1]).filter((file) => !excluded.has(file) && !file.startsWith("src/components/shared/ModulesComposer/"))
);

// Every code blob of the base in one cat-file call (sizes are bytes, so parse a Buffer)
const basePaths = gitText(["ls-tree", "-r", "--name-only", "-z", BASE_TAG]).split("\0").filter(Boolean);
const baseSet = new Set(basePaths);
const noFolder = chosen.filter((id) => !basePaths.some((file) => file.startsWith(`${SITE}/${id}/`)));
if (noFolder.length) fail(`no folder in ${BASE_TAG} for: ${noFolder.join(", ")}`);
const blobs = new Map();
const codePaths = basePaths.filter((file) => READABLE.test(file));
const out = git(["cat-file", "--batch"], codePaths.map((file) => `${BASE_TAG}:${file}\n`).join(""));
for (let pos = 0, i = 0; pos < out.length; i++) {
  const eol = out.indexOf(10, pos);
  const size = Number(out.subarray(pos, eol).toString().split(" ")[2]);
  blobs.set(codePaths[i], out.subarray(eol + 1, eol + 1 + size).toString("utf8"));
  pos = eol + size + 2;
}

const onDisk = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;
const has = (file) => baseSet.has(file) || onDisk(file);
// Everything is computed before the first write, so patched files are read from the base blob (the patch is not applied yet)
const read = (file) => blobs.get(file) ?? fs.readFileSync(file, "utf8");
const seeds = [
  ...patched,
  ...basePaths.filter((file) => file.startsWith("src/components/") || chosen.some((id) => file.startsWith(`${SITE}/${id}/`))),
];
const missing = [...importClosure(seeds, read, has)].filter((file) => !onDisk(file));

// .env: copy the base line of each key, replacing ours or appending
const keys = [...new Set(chosen.flatMap((id) => ENV_KEYS[id] ?? []))];
const envDone = [];
const envWrites = [];
for (const file of ENV_FILES.filter(onDisk)) {
  let baseText;
  try {
    baseText = gitText(["show", `${BASE_TAG}:${file}`]);
  } catch {
    continue;
  }
  const raw = fs.readFileSync(file, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  let text = raw;
  for (const key of keys) {
    const keyLine = new RegExp(`^${key}=[^\r\n]*`, "m");
    const line = baseText.match(keyLine)?.[0];
    if (!line) continue;
    text = keyLine.test(text) ? text.replace(keyLine, () => line) : `${text}${text && !text.endsWith("\n") ? eol : ""}${line}${eol}`;
    envDone.push(`${file}:${key}`);
  }
  if (text !== raw) envWrites.push([file, text]);
}

// Write phase: nothing above touched the project
if (!isDryRun) {
  const list = path.join(os.tmpdir(), `setup-add-${process.pid}.txt`);
  try {
    git([...applyArgs, patchFile]);
    if (missing.length) {
      fs.writeFileSync(list, missing.join("\0"));
      git(["checkout", BASE_TAG, `--pathspec-from-file=${list}`, "--pathspec-file-nul"]);
    }
    for (const [file, text] of envWrites) fs.writeFileSync(file, text);
  } catch (error) {
    fs.rmSync(list, { force: true }); // fail() exits, so finally would not run
    fail(`failed while writing, the project may be half changed: run \`git reset --hard && git clean -fd\` to undo\n${gitError(error)}`);
  } finally {
    fs.rmSync(list, { force: true });
  }
}

const byFolder = {};
for (const file of missing) byFolder[file.split("/").slice(0, 2).join("/")] = (byFolder[file.split("/").slice(0, 2).join("/")] ?? 0) + 1;
const top = Object.entries(byFolder).sort((a, b) => b[1] - a[1]).map(([folder, n]) => `${folder} ${n}`).join(", ");
console.log(`setup-add${isDryRun ? " (dry run, nothing written)" : ""}: base ${commit.slice(0, 8)}`);
console.log(`sections: ${chosen.join(", ") || "(none)"}`);
console.log(`${missing.length} files restored (${top})`);
console.log(`${patched.size} files patched`);
console.log(`.env keys: ${envDone.join(", ") || "(none)"}`);
