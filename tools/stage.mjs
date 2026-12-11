/**
 * Stage the public site the way GitHub Pages does, then check the copy.
 * The checks are format-agnostic: a concept page is not required to have a script.
 * `npm run verify` runs this with --check. The Pages workflow runs it to fill _site.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HARNESS_DOCS = [
  "harness/guide.html",
  "harness/SPEC.md",
  "harness/PROCESS.md",
  "harness/RUBRIC.md",
  "harness/LEARNER.md",
  "harness/PLAYBOOK.md",
  "harness/AUTHORING.md",
  "harness/README.md",
];
const DEV_NAMES = ["tools", "node_modules", "package.json", "package-lock.json", ".github"];

export function stageInto(root, dest) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  for (const name of ["index.html", "LICENSE"]) {
    fs.copyFileSync(path.join(root, name), path.join(dest, name));
  }
  for (const name of ["assets", "concepts", "harness"]) {
    fs.cpSync(path.join(root, name), path.join(dest, name), { recursive: true });
  }
  fs.writeFileSync(path.join(dest, ".nojekyll"), "");
}

function sharedAssetRels(root) {
  const rels = [];
  for (const sub of ["css", "js"]) {
    const dir = path.join(root, "assets", sub);
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      if (name.endsWith(".css") || name.endsWith(".js")) rels.push(`assets/${sub}/${name}`);
    }
  }
  if (fs.existsSync(path.join(root, "assets", "favicon.svg"))) rels.push("assets/favicon.svg");
  return rels;
}

function liveSeriesParts(root, slug) {
  const dir = path.join(root, "concepts", slug);
  if (!fs.existsSync(dir)) return [];
  const parts = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".html") || entry.name === "index.html") continue;
    parts.push(`concepts/${slug}/${entry.name}`);
  }
  return parts;
}

function existsAsPage(abs) {
  if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return true;
  return fs.existsSync(path.join(abs, "index.html"));
}

function localRefs(text) {
  const refs = [];
  for (const match of text.matchAll(/(?:href|src)=["']([^"']+)["']/g)) refs.push(match[1]);
  for (const match of text.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) refs.push(match[2]);
  for (const match of text.matchAll(/from ["'](\.[^"']+)["']/g)) refs.push(match[1]);
  return refs;
}

function resolveLocal(fromFile, url) {
  const clean = url.split("#")[0].split("?")[0].trim();
  if (!clean || clean.startsWith("#") || clean.startsWith("mailto:") || clean.startsWith("data:")) return null;
  if (/^https?:/i.test(clean)) return null;
  if (clean.startsWith("/")) return { rootAbsolute: clean };
  return { abs: path.resolve(path.dirname(fromFile), clean) };
}

export function linkProblems(siteDir) {
  const problems = [];
  const files = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(html|css|js)$/.test(entry.name)) files.push(full);
    }
  }
  walk(siteDir);
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    for (const url of localRefs(text)) {
      const resolved = resolveLocal(file, url);
      if (!resolved) continue;
      const where = path.relative(siteDir, file);
      if (resolved.rootAbsolute) {
        problems.push(`${where} uses a root-absolute URL, which breaks project-page hosting: ${resolved.rootAbsolute}`);
        continue;
      }
      const rel = path.relative(siteDir, resolved.abs);
      if (rel.startsWith("..") || path.isAbsolute(rel) || !existsAsPage(resolved.abs)) {
        problems.push(`${where} links to a file that was not staged: ${url}`);
      }
    }
  }
  return problems;
}

export function workflowProblems(text) {
  const problems = [];
  if (!/node tools\/stage\.mjs/.test(text)) {
    problems.push("pages.yml must stage the site with node tools/stage.mjs");
  }
  for (const hit of text.match(/concepts\/[a-z0-9-]+\/[A-Za-z0-9_.-]+/g) || []) {
    if (!hit.endsWith("/index.html")) problems.push(`pages.yml names a concept file (${hit})`);
  }
  return problems;
}

const MENTION = /(?:^|[\s`"'(]|\/)((?:concepts|assets|harness)\/[A-Za-z0-9_./-]+\.(?:woff2|json|html|mjs|css|svg|md|js))(?![A-Za-z0-9])/g;

export function missingPathMentions(root) {
  const problems = [];
  const skip = new Set(["node_modules", ".git", "_site", ".smoke"]);
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      const ext = path.extname(entry.name);
      if (entry.name.endsWith(".test.mjs")) continue;
      if (![".html", ".css", ".js", ".mjs", ".md", ".yml", ".yaml"].includes(ext)) continue;
      const text = fs.readFileSync(full, "utf8");
      for (const match of text.matchAll(MENTION)) {
        const rel = match[1];
        if (!fs.existsSync(path.join(root, rel))) {
          problems.push(`${path.relative(root, full)} mentions missing file ${rel}`);
        }
      }
    }
  }
  walk(root);
  return problems;
}

export async function siteProblems(root, dest) {
  const problems = [];
  const { concepts } = await import(pathToFileURL(path.join(root, "assets/js/manifest.js")).href);
  const required = [
    "index.html",
    ".nojekyll",
    ...sharedAssetRels(root),
    ...HARNESS_DOCS,
    ...concepts.flatMap((concept) => [
      `concepts/${concept.slug}/index.html`,
      ...liveSeriesParts(root, concept.slug),
    ]),
  ];
  for (const rel of required) {
    if (!fs.existsSync(path.join(dest, rel))) problems.push(`staged site is missing ${rel}`);
  }
  for (const name of DEV_NAMES) {
    if (fs.existsSync(path.join(dest, name))) problems.push(`staged site includes dev file ${name}`);
  }
  problems.push(...linkProblems(dest));
  const workflow = path.join(root, ".github/workflows/pages.yml");
  if (fs.existsSync(workflow)) problems.push(...workflowProblems(fs.readFileSync(workflow, "utf8")));
  problems.push(...missingPathMentions(root));
  return problems;
}

async function main() {
  const check = process.argv.includes("--check");
  const destArg = process.argv.slice(2).find((arg) => arg !== "--check");
  const dest = check
    ? fs.mkdtempSync(path.join(os.tmpdir(), "ninti-site-"))
    : path.resolve(repoRoot, destArg || "_site");
  try {
    stageInto(repoRoot, dest);
    const problems = await siteProblems(repoRoot, dest);
    if (problems.length) {
      for (const problem of problems) console.error(problem);
      console.error(`\nStaging check failed with ${problems.length} problem(s).`);
      process.exit(1);
    }
    console.log(check ? "Staging check passed." : `Staged public site at ${dest}`);
  } finally {
    if (check) fs.rmSync(dest, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
