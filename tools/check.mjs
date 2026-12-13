/**
 * Format-agnostic gates: document skeleton, English, links, manifest,
 * assessment shape, and the retired-studio lock-in note.
 * Layout, stage counts, and studio widgets are not checked.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "node-html-parser";
import { concepts as manifestConcepts } from "../assets/js/manifest.js";
import { hasMainVerb, statesPurpose } from "./definition.mjs";
import { walk } from "./pages.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function fail(file, message) {
  const where = typeof file === "string" ? file : path.relative(root, file);
  errors.push(`${where}: ${message}`);
}

function read(rel) {
  const file = path.join(root, rel);
  return { file, text: fs.readFileSync(file, "utf8") };
}

const required = [
  "assets/css/ninti.css",
  "assets/js/ninti.js",
  "assets/js/kit.js",
  "assets/js/manifest.js",
  "assets/js/home.js",
  "assets/js/math.js",
  "assets/js/draw.js",
  "assets/favicon.svg",
  "harness/SPEC.md",
  "harness/RUBRIC.md",
  "harness/AUTHORING.md",
  "harness/PROCESS.md",
  "harness/README.md",
  "harness/PLAYBOOK.md",
  "harness/LEARNER.md",
  "harness/checklist.json",
  "harness/guide.html",
  "index.html",
];
for (const rel of required) {
  if (!fs.existsSync(path.join(root, rel))) fail(rel, "missing required file");
}
if (fs.existsSync(path.join(root, "templates/concept"))) {
  fail("templates/concept", "the concept template was retired and must not return");
}

const spec = read("harness/SPEC.md").text;
if (!/retired/i.test(spec) || !/generation v2/i.test(spec)) {
  fail("harness/SPEC.md", "must record that generation v2 is retired");
}
const playbook = read("harness/PLAYBOOK.md").text;
if (!/not a template/i.test(playbook)) {
  fail("harness/PLAYBOOK.md", "must say the playbook is not a template");
}

const textExt = new Set([".html", ".js", ".mjs", ".css", ".md", ".json", ".svg", ".txt"]);
const cjk = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
for (const file of walk(root)) {
  if (!textExt.has(path.extname(file))) continue;
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    if (cjk.test(line)) fail(file, `non-English script at line ${i + 1}`);
  });
}

for (const file of walk(root).filter((item) => [".js", ".mjs"].includes(path.extname(item)))) {
  const checked = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (checked.status !== 0) fail(file, checked.stderr.trim() || "syntax check failed");
}

function loadHtml(rel) {
  const { file, text } = read(rel);
  return { file, text, dom: parse(text, { blockTextElements: { script: true, style: true } }) };
}

function hrefExists(fromFile, url) {
  const clean = url.split("#")[0].split("?")[0];
  if (!clean || clean === "." || clean === "./") {
    return fs.existsSync(path.join(path.dirname(fromFile), "index.html"));
  }
  const abs = path.resolve(path.dirname(fromFile), clean);
  if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return true;
  if (fs.existsSync(path.join(abs, "index.html"))) return true;
  return false;
}

function isHomeLink(fromFile, url) {
  const clean = url.split("#")[0].split("?")[0];
  if (!clean || clean.startsWith("http") || clean.startsWith("#") || clean.startsWith("mailto:")) return false;
  const abs = path.resolve(path.dirname(fromFile), clean);
  const home = path.join(root, "index.html");
  if (abs === home) return true;
  if (path.join(abs, "index.html") === home) return true;
  return false;
}

function checkLinks(file, dom, raw) {
  const urls = [];
  dom.querySelectorAll("[href]").forEach((el) => urls.push(el.getAttribute("href")));
  dom.querySelectorAll("[src]").forEach((el) => urls.push(el.getAttribute("src")));
  for (const url of urls) {
    if (!url || url.startsWith("#") || url.startsWith("mailto:") || url.startsWith("http://") || url.startsWith("https://")) {
      continue;
    }
    if (url.startsWith("/")) fail(file, `root-absolute URL breaks project-page hosting: ${url}`);
    else if (!hrefExists(file, url)) fail(file, `missing target for ${url}`);
  }
  if (/<script[^>]+src=["']https?:/i.test(raw)) fail(file, "external script");
  if (/\sonclick\s*=/.test(raw)) fail(file, "inline onclick handler");
}

function checkDocument(file, dom, raw) {
  const html = dom.querySelector("html");
  if (html?.getAttribute("lang") !== "en") fail(file, "html lang must be en");
  if (!dom.querySelector("meta[charset]")) fail(file, "missing charset");
  if (!dom.querySelector('meta[name="viewport"]')) fail(file, "missing viewport");
  if (!dom.querySelector("title")?.text.trim()) fail(file, "missing title");
  if (dom.querySelectorAll("h1").length !== 1) fail(file, "expected exactly one h1");
  if (!dom.querySelector("main#main")) fail(file, "missing main#main");
  if (!dom.querySelector('a.skip, a[href="#main"]')) fail(file, "missing skip link");
  if (!dom.querySelector('link[rel="icon"]')) fail(file, "missing icon");
  dom.querySelectorAll("button").forEach((button) => {
    if (!button.getAttribute("type")) fail(file, "button missing type");
  });
  dom.querySelectorAll("img").forEach((img) => {
    if (img.getAttribute("alt") === null) fail(file, "img missing alt");
  });
  checkLinks(file, dom, raw);
}

function hasBackLink(file, dom) {
  return [...dom.querySelectorAll("a[href]")].some((anchor) => {
    const label = `${anchor.text || ""} ${anchor.getAttribute("aria-label") || ""}`.toLowerCase();
    return label.includes("all explainers") && isHomeLink(file, anchor.getAttribute("href") || "");
  });
}

const htmlRels = walk(root)
  .filter((file) => file.endsWith(".html"))
  .map((file) => path.relative(root, file).split(path.sep).join("/"));

for (const rel of htmlRels) {
  const { file, text, dom } = loadHtml(rel);
  checkDocument(file, dom, text);
  const isConcept = rel.startsWith("concepts/") && rel.endsWith("/index.html");
  if (isConcept && !hasBackLink(file, dom)) {
    fail(file, 'missing an "All explainers" link to the landing page');
  }
}

function showsSealed(text, snippet) {
  if (/[a-z]/i.test(snippet)) return text.includes(snippet);
  const escaped = snippet.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![0-9.])${escaped}(?![0-9])`).test(text);
}

function sealedSnippets(data) {
  const snippets = [];
  const accept = String(data.freshExample?.accept || "");
  if (accept.length >= 8) snippets.push(accept);
  const prompt = String(data.freshExample?.prompt || "");
  // Decimals and fractions are distinctive. Bare integers collide with dates,
  // counts, and CSS, so they are not a practical seal by themselves.
  for (const match of prompt.matchAll(/\d+\.\d+|\d+\/\d+/g)) snippets.push(match[0]);
  return snippets;
}

function designerVisibleFiles(slug) {
  const dir = path.join(root, "concepts", slug);
  const out = [];
  function walk(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.name === "exam") continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".html") || entry.name === "DESIGN.md") out.push(full);
    }
  }
  if (fs.existsSync(dir)) walk(dir);
  return out;
}

const CONCEPT_NAME = {
  bayes: /bayes/i,
  fourier: /fourier/i,
  eigenvectors: /eigenvector/i,
  derivative: /\bderivative\b/i,
  "central-limit": /central limit/i,
};
function formulaIn(text) {
  const stripped = text.replace(/central limit/gi, "");
  return /\b(equals|integral|det|divided|lambda|sigma)\b/i.test(stripped) || /\blimit\b/i.test(stripped);
}

function standsAlone(slug, text) {
  const name = CONCEPT_NAME[slug];
  return Boolean(name && name.test(text) && formulaIn(text));
}

function checkAssessment(slug) {
  const rel = `concepts/${slug}/exam/assessment.json`;
  const file = path.join(root, rel);
  const leaked = path.join(root, "concepts", slug, "assessment.json");
  if (fs.existsSync(leaked)) {
    fail(`concepts/${slug}/assessment.json`, "bars must live in exam/, not beside the Designer");
  }
  if (!fs.existsSync(file)) {
    fail(rel, "missing exam/assessment.json");
    return;
  }
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    fail(rel, `invalid JSON (${error.message})`);
    return;
  }
  const bars = data.passBars || {};
  for (const dimension of ["definition", "motivation", "use", "procedure", "core"]) {
    if (!bars[dimension] || String(bars[dimension]).length < 20) {
      fail(rel, `pass bar for ${dimension} is missing`);
    }
  }
  if (!data.freshExample?.prompt || !data.freshExample?.accept) {
    fail(rel, "fresh example needs a prompt and an accept description");
  }
  if (!standsAlone(slug, String(bars.definition || ""))) {
    fail(rel, "definition must name the concept and state the formula in that same bar");
  }
  if (!statesPurpose(String(bars.definition || ""))) {
    fail(rel, "definition bar must say, in plain words, what the result means");
  }
  const snippets = sealedSnippets(data);
  for (const visible of designerVisibleFiles(slug)) {
    const text = fs.readFileSync(visible, "utf8");
    for (const snippet of snippets) {
      if (showsSealed(text, snippet)) {
        fail(path.relative(root, visible), `sealed exam text is visible to the Designer: ${snippet}`);
      }
    }
  }
  const livePath = path.join(root, "concepts", slug, "index.html");
  if (!fs.existsSync(livePath)) return;
  const live = fs.readFileSync(livePath, "utf8");
  const blocks = [...live.matchAll(/<(p|h1|li|figcaption)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map((match) => match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  const definitions = blocks.filter((text) => standsAlone(slug, text));
  if (!definitions.length) {
    fail(livePath, "no standalone definition: the name and the formula must share one sentence");
  }
  if (definitions.some((text) => !hasMainVerb(text))) {
    fail(livePath, "definition sentence has no main verb");
  }
  if (definitions.some((text) => !statesPurpose(text))) {
    fail(livePath, "definition sentence does not say what the result means");
  }
  const script = live.match(/<script[^>]*src=["']([^"']+)["']/);
  const scriptText = script ? fs.readFileSync(path.resolve(path.dirname(livePath), script[1]), "utf8") : "";
  const drags = /pointerdown|mousedown|touchstart/.test(scriptText);
  const keyboard = /<button\b|<input\b/.test(live);
  if (drags && !keyboard) {
    fail(livePath, "a dragged figure needs a keyboard control as well");
  }
}

function checkDesign(slug) {
  const rel = `concepts/${slug}/DESIGN.md`;
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) {
    fail(rel, "missing DESIGN.md");
    return "";
  }
  const text = fs.readFileSync(file, "utf8");
  for (const heading of ["Analysis", "Candidates", "Results", "Winner"]) {
    if (!new RegExp(`^#+\\s+.*${heading}`, "im").test(text)) {
      fail(rel, `missing a ${heading} section`);
    }
  }
  if (!/^#+\s+.*lost/im.test(text)) fail(rel, "missing a section on what lost");
  if (!/^#+\s+.*medium/im.test(text)) fail(rel, "missing a Medium section");
  if (!/^#+\s+.*audit/im.test(text)) fail(rel, "missing an Audit section");
  const candidateRoot = path.join(root, "concepts", slug, "candidates");
  if (!fs.existsSync(candidateRoot)) {
    fail(rel, "missing candidates directory");
    return text;
  }
  const built = fs.readdirSync(candidateRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(candidateRoot, entry.name, "index.html")));
  if (built.length < 3) fail(rel, `expected at least 3 candidate pages, found ${built.length}`);
  const quietMedia = new Set(["essay", "story", "dialogue", "problems", "series", "sheet"]);
  const quiet = built.filter((entry) => {
    const html = fs.readFileSync(path.join(candidateRoot, entry.name, "index.html"), "utf8");
    const medium = html.match(/data-medium=["']([^"']+)["']/);
    if (!medium || !quietMedia.has(medium[1])) return false;
    if (/<(button|input|canvas|select|textarea)\b/i.test(html)) return false;
    if (/<script\b/i.test(html)) return false;
    return true;
  });
  if (quiet.length < 1) fail(rel, "need a non-interactive candidate in another medium");
  return text;
}

const studioMarkers = ["data-stage-nav", "data-eq-slot", "data-predict-stepper", "data-stage-tab"];

for (const concept of manifestConcepts) {
  const rel = `concepts/${concept.slug}/index.html`;
  if (!fs.existsSync(path.join(root, rel))) {
    fail(rel, "manifest concept has no page");
    continue;
  }
  if (concept.legacy) continue;
  const design = checkDesign(concept.slug);
  checkAssessment(concept.slug);
  const page = fs.readFileSync(path.join(root, rel), "utf8");
  if (!/data-medium=["'][^"']+["']/.test(page)) fail(rel, "live page needs data-medium");
  const hits = studioMarkers.filter((marker) => page.includes(marker));
  if (hits.length >= 2 && !(/diverg/i.test(design) && /studio/i.test(design) && /learner/i.test(design))) {
    fail(rel, "retired studio markers without a divergence record in DESIGN.md");
  }
}

const home = loadHtml("index.html");
const cards = [...home.dom.querySelectorAll("[data-concept-card]")];
if (cards.length !== manifestConcepts.length) {
  fail("index.html", `expected ${manifestConcepts.length} concept cards, found ${cards.length}`);
}
manifestConcepts.forEach((concept, index) => {
  const card = cards[index];
  if (!card) return;
  if (card.getAttribute("data-concept-slug") !== concept.slug) {
    fail("index.html", `card ${index + 1} should be ${concept.slug}`);
  }
  if (card.getAttribute("href") !== `concepts/${concept.slug}/`) {
    fail("index.html", `card ${concept.slug} href does not match the manifest`);
  }
  const text = card.text || "";
  if (!text.includes(concept.question)) fail("index.html", `card ${concept.slug} is missing its question`);
  if (!text.includes(concept.name)) fail("index.html", `card ${concept.slug} is missing its name`);
  const legacyPhrase = "Legacy (pre-zero-base)";
  if (concept.legacy && !text.includes(legacyPhrase)) {
    fail("index.html", `card ${concept.slug} must be marked ${legacyPhrase}`);
  }
  if (!concept.legacy && text.includes(legacyPhrase)) {
    fail("index.html", `card ${concept.slug} is not legacy`);
  }
});

if (errors.length) {
  for (const error of errors) console.error(error);
  console.error(`\nCheck failed with ${errors.length} problem(s).`);
  process.exit(1);
}
console.log("Check passed.");
