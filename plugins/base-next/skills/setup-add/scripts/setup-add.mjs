// Brings items of base-next (sections, features) back into a client project made by setup-core.
// This file holds the import resolution and closure; run `node setup-add.mjs --self-check` to test it.
import assert from "node:assert/strict";
import path from "node:path";

const TRY_SUFFIXES = ["", ".ts", ".tsx", ".js", ".jsx", ".scss", ".css", ".json", "/index.ts", "/index.tsx", "/index.js", "/index.scss", "/_index.scss"];
const READABLE = /\.(?:tsx?|jsx?|scss|css)$/;

// Project-relative path a spec points to, or null for packages and anything missing. `has` must be true for files only
const resolveImport = (from, spec, has) => {
  spec = spec.replace(/[?#].*$/, "");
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
