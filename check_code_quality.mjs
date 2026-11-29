import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
const FILES = [
  "index.html",
  "verify.py",
  "css/base.css",
  "css/controls.css",
  "css/cards.css",
  "css/theater.css",
  "css/sidebar.css",
  "css/timeline.css",
  "css/categories.css",
  "js/constants.js",
  "js/router.js",
  "js/store.js",
  "js/sponsorblock.js",
  "js/player.js",
  "js/render.js",
  "js/categories.js",
  "js/clips.js",
  "js/extras.js",
  "js/custom-yt.js",
  "js/main.js",
];

let failed = false;
for (const rel of FILES) {
  const full = path.join(ROOT, rel);
  const content = fs.readFileSync(full, "utf8");
  const lines = content.split(/\r?\n/).length;
  const ok = lines < 500;
  if (!ok) failed = true;
  if (rel.startsWith("css/") && /backdrop-filter\s*:/i.test(content)) {
    failed = true;
    console.error(`PERF FAIL: ${rel} contains backdrop-filter`);
  }
  console.log(`LOC ${rel.padEnd(20)} ${String(lines).padStart(4)} / 500  ${ok ? "OK" : "FAIL"}`);
}

// Measure per-function cyclomatic complexity on js/*.js
const BRANCH_RE = /\b(if|else\s+if|for|while|case|catch)\b|\?\s*[^:]+\s*:|&&|\|\|/g;
let maxCC = 0;
let maxFn = "";

for (const rel of FILES.filter((f) => f.startsWith("js/"))) {
  const code = fs.readFileSync(path.join(ROOT, rel), "utf8");
  // Syntax check
  new vm.Script(code, { filename: rel });

  // Extract named functions & measure branch count
  const fnRe = /function\s+([a-zA-Z0-9_$]+)\s*\([^)]*\)\s*\{/g;
  let m;
  while ((m = fnRe.exec(code)) !== null) {
    const name = m[1];
    let depth = 1;
    let i = m.index + m[0].length;
    while (i < code.length && depth > 0) {
      if (code[i] === "{") depth++;
      else if (code[i] === "}") depth--;
      i++;
    }
    const body = code.slice(m.index + m[0].length, i - 1);
    const branches = (body.match(BRANCH_RE) || []).length;
    const cc = 1 + branches;
    if (cc > maxCC) { maxCC = cc; maxFn = `${rel}:${name}`; }
    if (cc > 10) {
      failed = true;
      console.error(`COMPLEXITY FAIL: ${rel}:${name} has CC=${cc} (limit 10)`);
    }
  }
}

console.log(`MAX_CYCLOMATIC_COMPLEXITY: ${maxCC} (${maxFn}) — limit 10`);
if (failed) process.exit(1);
console.log("CODE_QUALITY_GATE_PASS");
