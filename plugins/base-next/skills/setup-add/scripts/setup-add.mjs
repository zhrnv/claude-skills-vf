// Brings items of base-next (sections, features) back into a client project made by setup-core: restores their files
// from the base-origin tag and adds their lines to the files the core kept. Never overwrites a file the client changed.
// Usage: node setup-add.mjs --list | node setup-add.mjs --items=<id,id,...> [--dry-run]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const BASE_TAG = "base-origin";
const ENV_FILES = [".env.development", ".env.preproduction", ".env.production"];

const args = process.argv.slice(2);
const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const isDryRun = args.includes("--dry-run");
const fail = (message) => {
  console.error(`setup-add: ${message}`);
  process.exit(1);
};

// [locale] and (site) in the paths are names, not patterns
const gitEnv = { ...process.env, GIT_LITERAL_PATHSPECS: "1" };
const git = (gitArgs, input) =>
  execFileSync("git", gitArgs, { env: gitEnv, encoding: "utf8", input, stdio: ["pipe", "pipe", "pipe"], maxBuffer: 256 * 1024 * 1024 });

let commit;
try {
  commit = git(["rev-parse", `${BASE_TAG}^{commit}`]).trim();
} catch {
  fail(`no ${BASE_TAG} tag here: run this in a client project made by setup-core`);
}
const catalogFile = path.join(path.dirname(fileURLToPath(import.meta.url)), "catalogs", `${commit}.json`);
if (!fs.existsSync(catalogFile)) fail(`this project starts from base ${commit.slice(0, 8)} and there is no catalog for it: this project is not covered`);
const catalog = JSON.parse(fs.readFileSync(catalogFile, "utf8"));
const byId = new Map(catalog.items.map((item) => [item.id, item]));

if (args.includes("--list")) {
  for (const item of catalog.items)
    console.log(`${item.id}\t${item.type}\t${item.group ?? ""}\t${item.label}${item.requires.length ? `\t(precisa de: ${item.requires.join(", ")})` : ""}`);
  process.exit(0);
}

const requested = (option("items") ?? "").split(",").map((id) => id.trim()).filter(Boolean);
if (!requested.length) fail("Usage: node setup-add.mjs --list | --items=<id,id,...> [--dry-run]");
const unknown = requested.filter((id) => !byId.has(id));
if (unknown.length) fail(`unknown items: ${unknown.join(", ")} (see --list)`);

// Dependencies first
const ordered = [];
const visiting = new Set();
const visit = (id) => {
  if (ordered.includes(id) || visiting.has(id)) return;
  visiting.add(id);
  byId.get(id).requires.forEach(visit);
  ordered.push(id);
};
requested.forEach(visit);

// Base blobs, and what the project has now
const baseBlob = new Map(
  git(["ls-tree", "-r", "-z", BASE_TAG])
    .split("\0")
    .filter(Boolean)
    .map((line) => [line.slice(line.indexOf("\t") + 1), line.slice(0, line.indexOf("\t")).split(" ")[2]])
);
const allPaths = [...new Set(ordered.flatMap((id) => [...byId.get(id).files, ...byId.get(id).cutFiles.map((cut) => cut.path)]))];
const existing = allPaths.filter((rel) => fs.existsSync(rel));
const hashes = existing.length ? git(["hash-object", "--stdin-paths"], existing.join("\n") + "\n").trim().split("\n") : [];
const projectBlob = new Map(existing.map((rel, index) => [rel, hashes[index]]));

// Text edits work on LF and write back the file's own line endings
const texts = new Map();
const readText = (rel) => {
  if (!texts.has(rel)) {
    if (!fs.existsSync(rel)) return undefined;
    const raw = fs.readFileSync(rel, "utf8");
    texts.set(rel, { eol: raw.includes("\r\n") ? "\r\n" : "\n", text: raw.replace(/\r\n/g, "\n"), changed: false });
  }
  return texts.get(rel);
};
const lineIndex = (lines, anchor) => {
  const matches = lines.map((line, index) => (line.trim() === anchor.trim() ? index : -1)).filter((index) => index >= 0);
  return matches.length === 1 ? matches[0] : -1;
};
const lastImportLine = (lines) => {
  let last = -1;
  let inImport = false;
  lines.forEach((line, index) => {
    if (/^import\b/.test(line)) inImport = true;
    if (inImport && /;\s*$/.test(line)) {
      last = index;
      inImport = false;
    }
  });
  return last;
};
// Index of the "}" that closes the "{" at `open`, skipping strings, template literals and comments
const matchingBrace = (text, open) => {
  let depth = 0;
  for (let index = open; index < text.length; index++) {
    const char = text[index];
    if (char === "/" && text[index + 1] === "/") index = text.indexOf("\n", index);
    else if (char === "/" && text[index + 1] === "*") index = text.indexOf("*/", index) + 1;
    else if (char === '"' || char === "'" || char === "`") {
      for (index++; index < text.length && text[index] !== char; index++) if (text[index] === "\\") index++;
    } else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return index;
    if (index < 0) return -1;
  }
  return -1;
};

// Each op returns "done" (already there), "ok" (applied to the in-memory text) or a reason it cannot apply
const OPS = {
  append(file, op) {
    if (file.text.includes(op.text)) return "done";
    file.text = `${file.text.replace(/\n*$/, "\n")}${op.text}\n`;
    return "ok";
  },
  insertAfter(file, op) {
    if (file.text.includes(op.text)) return "done";
    const lines = file.text.split("\n");
    const at = lineIndex(lines, op.anchor);
    if (at < 0) return `anchor "${op.anchor}" not found once`;
    lines.splice(at + 1, 0, op.text);
    file.text = lines.join("\n");
    return "ok";
  },
  insertBefore(file, op) {
    if (file.text.includes(op.text)) return "done";
    const lines = file.text.split("\n");
    const at = lineIndex(lines, op.anchor);
    if (at < 0) return `anchor "${op.anchor}" not found once`;
    lines.splice(at, 0, op.text);
    file.text = lines.join("\n");
    return "ok";
  },
  addImport(file, op) {
    const lines = file.text.split("\n");
    const from = op.from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (op.default) {
      if (lines.some((line) => new RegExp(`^import\\s+${op.default}\\b.*from\\s+["']${from}["']`).test(line))) return "done";
      lines.splice(lastImportLine(lines) + 1, 0, `import ${op.default} from "${op.from}";`);
    } else {
      const at = lines.findIndex((line) => new RegExp(`^import\\s*\\{[^}]*\\}\\s*from\\s*["']${from}["'];?\\s*$`).test(line));
      if (at >= 0) {
        const current = /\{([^}]*)\}/.exec(lines[at])[1].split(",").map((name) => name.trim()).filter(Boolean);
        const missing = op.names.filter((name) => !current.includes(name));
        if (!missing.length) return "done";
        lines[at] = lines[at].replace(/\{[^}]*\}/, `{ ${[...current, ...missing].join(", ")} }`);
      } else lines.splice(lastImportLine(lines) + 1, 0, `import { ${op.names.join(", ")} } from "${op.from}";`);
    }
    file.text = lines.join("\n");
    return "ok";
  },
  addToObject(file, op) {
    const declaration = new RegExp(`\\b(?:const|let|var)\\s+${op.object}\\b[^=]*=\\s*\\{`).exec(file.text);
    if (!declaration) return `object "${op.object}" not found`;
    const open = declaration.index + declaration[0].length - 1;
    const close = matchingBrace(file.text, open);
    if (close < 0) return `object "${op.object}" is not closed`;
    const inner = file.text.slice(open + 1, close);
    if (inner.includes(op.entry)) return "done";
    let replacement;
    if (!inner.includes("\n")) {
      const content = inner.trim().replace(/,$/, "");
      replacement = `{ ${content ? `${content}, ` : ""}${op.entry} }`;
    } else {
      const body = inner.replace(/\s*$/, "");
      const lastLine = body.split("\n").at(-1);
      const indent = /^\s*/.exec(lastLine)[0] || "  ";
      const entry = op.entry.includes("\n") ? op.entry : `${indent}${op.entry}`;
      const closingIndent = /[^\n]*$/.exec(file.text.slice(0, close))[0];
      replacement = `{${body}${/[,{]\s*$/.test(body) || !body.trim() ? "" : ","}\n${entry.replace(/,?\s*$/, ",")}\n${closingIndent}}`;
    }
    file.text = `${file.text.slice(0, open)}${replacement}${file.text.slice(close + 1)}`;
    return "ok";
  },
};

// Check every item before touching anything
const baseEnv = (name, key) => {
  try {
    return git(["show", `${BASE_TAG}:${name}`]).replace(/\r\n/g, "\n").match(new RegExp(`^${key}=.*$`, "m"))?.[0];
  } catch {
    return undefined;
  }
};
const evaluate = (order) => {
texts.clear();
const blocked = new Map();
const entered = [];
const toRestore = new Set();
const skipped = new Set();
const envSets = [];
for (const id of order) {
  const item = byId.get(id);
  const blockingDependency = item.requires.find((dependency) => blocked.has(dependency));
  if (blockingDependency) {
    blocked.set(id, `needs ${blockingDependency}, which was blocked`);
    continue;
  }
  const reasons = [];
  const restoreHere = [];
  for (const cut of item.cutFiles) {
    const now = projectBlob.get(cut.path);
    if (now === baseBlob.get(cut.path)) continue;
    if (now === cut.coreHash) restoreHere.push(cut.path);
    else reasons.push(`${cut.path} is no longer as the core left it`);
  }
  // Ops run on a copy, so a blocked item leaves no trace
  const snapshot = new Map([...texts].map(([rel, file]) => [rel, { ...file }]));
  for (const op of item.ops) {
    if (op.op === "envRestore") continue;
    const file = readText(op.file);
    if (!file) {
      reasons.push(`${op.file} does not exist`);
      continue;
    }
    const before = file.text;
    const result = OPS[op.op](file, op);
    if (result === "ok") file.changed = file.changed || file.text !== before;
    else if (result !== "done") reasons.push(`${op.file}: ${result}`);
  }
  if (reasons.length) {
    texts.clear();
    snapshot.forEach((file, rel) => texts.set(rel, file));
    blocked.set(id, reasons.join("; "));
    continue;
  }
  for (const rel of item.files) {
    const now = projectBlob.get(rel);
    if (now === undefined) toRestore.add(rel);
    else if (now !== baseBlob.get(rel)) skipped.add(rel);
  }
  restoreHere.forEach((rel) => toRestore.add(rel));
  for (const op of item.ops.filter((candidate) => candidate.op === "envRestore"))
    for (const name of ENV_FILES) {
      const line = baseEnv(name, op.key);
      if (line && fs.existsSync(name)) envSets.push({ name, key: op.key, line });
    }
  entered.push(id);
}
return { blocked, entered, toRestore, skipped, envSets };
};
// A dependency enters only while an item that needs it enters too
const neededBy = (roots) => {
  const needed = new Set();
  const add = (id) => {
    if (needed.has(id)) return;
    needed.add(id);
    byId.get(id).requires.forEach(add);
  };
  roots.forEach(add);
  return needed;
};
let order = ordered;
let result = evaluate(order);
for (;;) {
  const needed = neededBy(requested.filter((id) => result.entered.includes(id)));
  const next = order.filter((id) => needed.has(id) || (requested.includes(id) && result.blocked.has(id)));
  if (next.length === order.length) break;
  order = next;
  result = evaluate(order);
}
const { blocked, entered, toRestore, skipped, envSets } = result;

const changedFiles = [...texts].filter(([, file]) => file.changed).map(([rel]) => rel);
if (!isDryRun) {
  if (toRestore.size) {
    const listFile = path.join(os.tmpdir(), `setup-add-${process.pid}.txt`);
    fs.writeFileSync(listFile, [...toRestore].join("\0"));
    try {
      git(["checkout", BASE_TAG, `--pathspec-from-file=${listFile}`, "--pathspec-file-nul"]);
    } finally {
      fs.rmSync(listFile, { force: true });
    }
  }
  for (const rel of changedFiles) {
    const file = texts.get(rel);
    fs.writeFileSync(rel, file.text.replace(/\n/g, file.eol));
  }
  for (const { name, key, line } of envSets) {
    const raw = fs.readFileSync(name, "utf8");
    const eol = raw.includes("\r\n") ? "\r\n" : "\n";
    const lines = raw.replace(/\r\n/g, "\n").split("\n");
    const at = lines.findIndex((candidate) => candidate.startsWith(`${key}=`));
    if (at >= 0) lines[at] = line;
    else {
      while (lines.at(-1) === "") lines.pop();
      lines.push(line, "");
    }
    fs.writeFileSync(name, lines.join(eol));
  }
}

const extra = entered.filter((id) => !requested.includes(id));
console.log(`setup-add${isDryRun ? " (dry run, nothing written)" : ""}: base ${commit.slice(0, 8)}`);
console.log(`  entered: ${entered.join(", ") || "none"}${extra.length ? ` (dependencies: ${extra.join(", ")})` : ""}`);
for (const [id, reason] of blocked) console.log(`  blocked: ${id}: ${reason}`);
console.log(`  ${toRestore.size} files restored, ${changedFiles.length} files edited${envSets.length ? `, ${new Set(envSets.map((set) => set.key)).size} .env keys set` : ""}`);
if (skipped.size) console.log(`  skipped, changed in the project (check by hand):\n    ${[...skipped].join("\n    ")}`);
process.exit(requested.some((id) => blocked.has(id)) ? 1 : 0);
