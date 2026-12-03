/**
 * Structural, accessibility, and cognitive-harness checks.
 * Exits 1 on any failure. Prints one line per problem.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "node-html-parser";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checklist = JSON.parse(fs.readFileSync(path.join(root, "harness/checklist.json"), "utf8"));
const errors = [];

function fail(file, message) {
  errors.push(`${path.relative(root, file)}: ${message}`);
}

function read(rel) {
  const file = path.join(root, rel);
  return { file, text: fs.readFileSync(file, "utf8") };
}

const required = [
  "assets/css/ninti.css",
  "assets/js/ninti.js",
  "assets/js/math.js",
  "assets/js/draw.js",
  "assets/favicon.svg",
  "harness/SPEC.md",
  "harness/RUBRIC.md",
  "harness/AUTHORING.md",
  "harness/checklist.json",
  "harness/guide.html",
  "templates/concept/index.html",
  "templates/concept/main.js",
  "index.html",
];
for (const rel of required) {
  if (!fs.existsSync(path.join(root, rel))) fail(path.join(root, rel), "missing required harness file");
}

const textExt = new Set([".html", ".js", ".mjs", ".css", ".md", ".json", ".svg", ".txt"]);
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const cjk = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
for (const file of walk(root)) {
  if (!textExt.has(path.extname(file))) continue;
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    if (cjk.test(line)) fail(file, `non-English script at line ${i + 1}`);
  });
}

const jsFiles = walk(root).filter((file) => [".js", ".mjs"].includes(path.extname(file)));
for (const file of jsFiles) {
  const checked = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (checked.status !== 0) fail(file, checked.stderr.trim() || "syntax check failed");
}

function loadHtml(rel) {
  const { file, text } = read(rel);
  return { file, text, dom: parse(text, { blockTextElements: { script: true, style: true } }) };
}

function hrefExists(fromFile, url) {
  const clean = url.split("#")[0].split("?")[0];
  if (!clean) return true;
  const abs = path.resolve(path.dirname(fromFile), clean);
  if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return true;
  if (fs.existsSync(path.join(abs, "index.html"))) return true;
  return false;
}

function checkLinks(file, dom) {
  const urls = [];
  dom.querySelectorAll("[href]").forEach((el) => urls.push(el.getAttribute("href")));
  dom.querySelectorAll("[src]").forEach((el) => urls.push(el.getAttribute("src")));
  for (const url of urls) {
    if (!url || url.startsWith("#") || url.startsWith("mailto:") || url.startsWith("http://") || url.startsWith("https://")) continue;
    if (url.startsWith("/")) fail(file, `root-absolute URL breaks project-page hosting: ${url}`);
    else if (!hrefExists(file, url)) fail(file, `missing target for ${url}`);
  }
  if (/<script[^>]+src=["']https?:/i.test(fs.readFileSync(file, "utf8"))) {
    fail(file, "external script");
  }
  if (/\sonclick\s*=/.test(fs.readFileSync(file, "utf8"))) fail(file, "inline onclick handler");
}

function checkDocument(file, dom) {
  const html = dom.querySelector("html");
  if (html?.getAttribute("lang") !== "en") fail(file, "html lang must be en");
  if (!dom.querySelector("meta[charset]")) fail(file, "missing charset");
  const viewport = dom.querySelector('meta[name="viewport"]');
  if (!viewport) fail(file, "missing viewport");
  if (!dom.querySelector("title")?.text.trim()) fail(file, "missing title");
  if (dom.querySelectorAll("h1").length !== 1) fail(file, "expected exactly one h1");
  if (!dom.querySelector("main#main")) fail(file, "missing main#main");
  if (!dom.querySelector('a.skip, a[href="#main"]')) fail(file, "missing skip link");
  const css = [...dom.querySelectorAll('link[rel="stylesheet"]')].some((el) =>
    (el.getAttribute("href") || "").endsWith("assets/css/ninti.css"),
  );
  if (!css) fail(file, "missing ninti.css");
  if (!dom.querySelector('link[rel="icon"]')) fail(file, "missing icon");
  dom.querySelectorAll("button").forEach((button) => {
    if (!button.getAttribute("type")) fail(file, "button missing type");
  });
  dom.querySelectorAll("img").forEach((img) => {
    if (img.getAttribute("alt") === null) fail(file, "img missing alt");
  });
  checkLinks(file, dom);
}

function checkConcept(entry) {
  const rel = path.join(entry.href, "index.html");
  const { file, text, dom } = loadHtml(rel);
  checkDocument(file, dom);
  const body = dom.querySelector("body");
  if (body?.getAttribute("data-ninti") !== "concept") fail(file, "body data-ninti must be concept");
  if (body?.getAttribute("data-concept") !== entry.id) fail(file, `data-concept must be ${entry.id}`);
  const script = dom.querySelector("script[type='module'], script[type=module]");
  if (!script) fail(file, "missing module script");
  const src = script?.getAttribute("src") || "";
  if (!src.endsWith("main.js")) fail(file, "module script must load main.js");
  const mainJs = path.resolve(path.dirname(file), src);
  if (!fs.existsSync(mainJs)) fail(file, "main.js missing");
  else if (!fs.readFileSync(mainJs, "utf8").includes("onHotTerm")) {
    fail(mainJs, "page script must listen with onHotTerm so symbols drive the picture");
  }

  for (const stage of checklist.stages) {
    const panel = dom.querySelector(`[data-stage="${stage}"]`);
    const tab = dom.querySelector(`[data-stage-tab="${stage}"]`);
    if (!panel) fail(file, `missing stage panel ${stage}`);
    if (!tab) fail(file, `missing stage tab ${stage}`);
    if (panel && stage === "hook" && panel.hasAttribute("hidden")) fail(file, "hook must be visible before script");
    if (panel && stage !== "hook" && !panel.hasAttribute("hidden")) fail(file, `${stage} must start hidden`);
  }
  if (!dom.querySelector("[data-stage-nav]")) fail(file, "missing stage nav");
  if (!dom.querySelector("[data-stage-next]") || !dom.querySelector("[data-stage-prev]")) {
    fail(file, "missing next/previous stage controls");
  }

  const hook = dom.querySelector('[data-stage="hook"]');
  const intuition = dom.querySelector('[data-stage="intuition"]');
  if (hook?.querySelector(".eq, [data-term]")) fail(file, "hook must stay free of formal notation");
  if (intuition?.querySelector(".eq, [data-term]")) fail(file, "intuition must stay free of the formal equation");

  const terms = dom.querySelectorAll("[data-term]");
  const names = new Set(terms.map((el) => el.getAttribute("data-term")).filter(Boolean));
  if (terms.length < checklist.minTermNodes) fail(file, "too few linked terms");
  if (names.size < checklist.minDistinctTerms) fail(file, "too few distinct linked terms");
  if (!dom.querySelector(".eq [data-term]")) fail(file, "equation must contain linked terms");

  const forms = dom.querySelectorAll('[data-stage="predict"] [data-predict]');
  if (forms.length < checklist.minPredictChallenges) fail(file, "predict stage needs at least two challenges");
  forms.forEach((form, index) => {
    const answer = form.getAttribute("data-answer");
    const values = form.querySelectorAll('input[type="radio"]').map((input) => input.getAttribute("value"));
    if (!answer || !values.includes(answer)) fail(file, `predict ${index + 1} answer is not one of the choices`);
    if (!form.getAttribute("data-correct") || !form.getAttribute("data-incorrect")) {
      fail(file, `predict ${index + 1} needs correct and incorrect feedback`);
    }
    if (!form.querySelector("[data-explain]")) fail(file, `predict ${index + 1} needs an explanation`);
    if (!form.querySelector('button[type="submit"]')) fail(file, `predict ${index + 1} needs a submit button`);
  });

  if (!dom.querySelector("[data-reveal], [data-from-stage], [data-stages]")) fail(file, "missing progressive disclosure");
  if (!dom.querySelector("canvas[aria-label]")) fail(file, "canvas needs an aria-label");
  const ranges = dom.querySelectorAll('input[type="range"]');
  if (!ranges.length) fail(file, "missing a slider");
  ranges.forEach((input) => {
    const id = input.getAttribute("id");
    const wrapped = input.parentNode?.rawTagName === "label" || input.closest?.("label");
    const labelled = input.getAttribute("aria-label") || input.getAttribute("aria-labelledby");
    if (!wrapped && !labelled) fail(file, `range #${id || "?"} has no accessible name`);
  });
  if (!dom.querySelector("[data-live]")) fail(file, "missing polite live region");
  if (!text.includes('lang="en"')) fail(file, "language attribute missing from source");

  const meter = dom.querySelector("[data-stage-meter]");
  if (!meter) fail(file, "missing stage progress meter");
  if (!dom.querySelector(".tablist")) fail(file, "missing stage tablist");

  for (const stage of checklist.stages) {
    const panel = dom.querySelector(`[data-stage="${stage}"]`);
    if (panel?.querySelector(".eq")) fail(file, `${stage} must not repeat the equation; keep it in the instrument slot`);
    const prose = stageProse(panel);
    const count = sentenceCount(prose);
    if (count > checklist.maxSentencesPerStage) {
      fail(file, `${stage} has ${count} sentences; keep it to ${checklist.maxSentencesPerStage}`);
    }
    if (prose.length > checklist.maxStageChars) {
      fail(file, `${stage} prose is ${prose.length} characters; keep it under ${checklist.maxStageChars}`);
    }
  }

  const outsideEq = [...dom.querySelectorAll(".eq")].filter((el) => !el.closest("[data-eq-slot]"));
  if (outsideEq.length) fail(file, "equation must live only in [data-eq-slot]");
  if (!dom.querySelector('[data-eq-slot] .eq[data-eq="bridge"]')) fail(file, "missing bridge equation in the instrument slot");
  if (!dom.querySelector('[data-eq-slot] .eq[data-eq="formal"]')) fail(file, "missing formal equation in the instrument slot");
  if (!dom.querySelector("[data-eq-slot] [data-hover-hint]")) fail(file, "missing hover affordance on the equation");

  const instrument = dom.querySelector("#instrument");
  const primary = instrument?.querySelector("[data-primary]");
  if (!primary) fail(file, "missing [data-primary] under the canvas");
  else if (!primary.querySelector("[data-hint]")) fail(file, "primary control needs a first-load hint chip");
  if (instrument && primary) {
    const kids = [...instrument.childNodes].filter((node) => node.tagName);
    const frameAt = kids.findIndex((node) => node.querySelector?.("canvas") && node !== primary);
    const plainAt = kids.findIndex((node) => marked(node, "data-plain"));
    const primaryAt = kids.findIndex((node) => node === primary || node.querySelector?.("[data-primary]"));
    if (frameAt < 0 || plainAt !== frameAt + 1) {
      fail(file, "plain-language line must sit directly under the canvas");
    }
    if (primaryAt !== plainAt + 1) {
      fail(file, "primary control must follow the plain-language line");
    }
  }
  checkNovice(file, dom);

  if (!dom.querySelector("[data-predict-stepper]")) fail(file, "predict challenges must sit in a stepper");
  if (!dom.querySelector("[data-predict-next]")) fail(file, "missing next-question control");
  const predictForms = [...dom.querySelectorAll('[data-stage="predict"] [data-predict]')];
  const visibleForms = predictForms.filter((form) => !form.hasAttribute("hidden"));
  if (predictForms.length > 1 && visibleForms.length !== 1) {
    fail(file, "only one prediction may be visible at a time");
  }

  if (!mainJs || !fs.existsSync(mainJs)) return;
  const scriptText = fs.readFileSync(mainJs, "utf8");
  if (!scriptText.includes("paintReveal")) fail(mainJs, "draw must call paintReveal so a guess moves the picture");
  if (dom.querySelector(".is-drag") && !scriptText.includes("grabHandle")) {
    fail(mainJs, "draggable canvas must draw grabHandle");
  }
}

function marked(node, name) {
  return Boolean(node && typeof node.hasAttribute === "function" && node.hasAttribute(name));
}

function hasAncestor(el, pred) {
  let node = el;
  while (node) {
    if (pred(node)) return true;
    node = node.parentNode;
  }
  return false;
}

function stageProse(panel) {
  if (!panel) return "";
  const chunks = [];
  for (const para of panel.querySelectorAll("p")) {
    if (hasAncestor(para, (node) => marked(node, "data-predict-stepper") || marked(node, "data-predict") || marked(node, "data-recap") || marked(node, "data-deeper") || marked(node, "data-more"))) {
      continue;
    }
    const kind = para.getAttribute("class") || "";
    if (/\b(kicker|feedback|explain|predict-progress|hint-chip|hover-hint|takeaway)\b/.test(kind)) continue;
    chunks.push(para.text.replace(/\s+/g, " ").trim());
  }
  return chunks.filter(Boolean).join(" ");
}

function sentenceCount(text) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return 0;
  return clean.split(/(?<=[.!?])\s+/).map((part) => part.trim()).filter(Boolean).length;
}

function wordCount(text) {
  return text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean).length;
}

const EARLY_JARGON =
  /\b(secants?|posteriors?|epicycles?|eigenvectors?|eigenvalues?|determinants?|matri(?:x|ces)|coefficients?|harmonics?)\b|[ΣσλΛπΠµμ∆Δ√∫∑]/u;
const VAGUE_TAB = /^(name|names|rule|state)$/i;
const DENSE_FORMULA = /trace|\(det\)|4\s*\/\s*π|π\s*n|πn/i;

function hiddenOnStage(el, stageName) {
  const stageIndex = checklist.stages.indexOf(stageName);
  let node = el;
  while (node && typeof node.hasAttribute === "function") {
    const stages = node.getAttribute("data-stages");
    if (stages && !stages.trim().split(/\s+/).includes(stageName)) return true;
    const from = node.getAttribute("data-from-stage") || node.getAttribute("data-reveal");
    if (from) {
      const fromIndex = checklist.stages.indexOf(from);
      if (fromIndex > stageIndex) return true;
    }
    node = node.parentNode;
  }
  return false;
}

function visibleEarly(el) {
  return !hiddenOnStage(el, "hook") || !hiddenOnStage(el, "intuition");
}

function checkNovice(file, dom) {
  dom.querySelectorAll("[data-stage-tab]").forEach((tab) => {
    const label = tab.text.trim();
    if (VAGUE_TAB.test(label)) fail(file, `stage tab "${label}" is vague; use a plain action`);
    if (EARLY_JARGON.test(label)) fail(file, `stage tab uses jargon before it is taught: ${label}`);
  });

  for (const stage of ["hook", "intuition"]) {
    const panel = dom.querySelector(`[data-stage="${stage}"]`);
    if (panel && EARLY_JARGON.test(panel.text)) {
      fail(file, `${stage} uses formal jargon before stage 3`);
    }
  }

  const instrument = dom.querySelector("#instrument");
  if (instrument) {
    const earlyBits = instrument.querySelectorAll(
      ".instrument-title, .prompt, [data-plain], [data-hint], [data-hover-hint], .readout-item, .slider-row, .legend li, .seg button, .harm-picker, output, summary",
    );
    earlyBits.forEach((el) => {
      if (!visibleEarly(el)) return;
      if (EARLY_JARGON.test(el.text)) fail(file, `stage 1–2 control or readout uses jargon: ${el.text.trim().slice(0, 80)}`);
    });
    const hookReadouts = [...instrument.querySelectorAll(".readout-item")].filter((el) => !hiddenOnStage(el, "hook"));
    if (hookReadouts.length > checklist.maxHookReadouts) {
      fail(file, `stage 1 shows ${hookReadouts.length} readouts; keep ${checklist.maxHookReadouts}`);
    }
    const hookRanges = [...instrument.querySelectorAll('input[type="range"]')].filter((el) => !hiddenOnStage(el, "hook"));
    if (hookRanges.length > checklist.maxHookRanges) {
      fail(file, `stage 1 shows ${hookRanges.length} sliders; keep a single primary control`);
    }
    const extras = [...instrument.querySelectorAll('input[type="range"], .seg, .harm-picker, .control-grid, button')].filter(
      (el) =>
        !hasAncestor(el, (node) => marked(node, "data-primary") || marked(node, "data-eq-slot") || marked(node, "data-more") || marked(node, "data-deeper")) &&
        !hiddenOnStage(el, "hook"),
    );
    if (extras.length) fail(file, "secondary controls must stay hidden until the stage that introduces them");
  }

  for (const id of ["a", "b", "c", "d"]) {
    const input = dom.querySelector(`input#${id}[type="range"]`);
    if (input && !hasAncestor(input, (node) => marked(node, "data-more"))) {
      fail(file, "raw matrix sliders must sit inside a More disclosure");
    }
  }

  for (const stage of checklist.stages) {
    const panel = dom.querySelector(`[data-stage="${stage}"]`);
    const first = [...(panel?.childNodes || [])].find((node) => node.tagName);
    const firstClass = first?.getAttribute?.("class") || "";
    if (!/\btakeaway\b/.test(firstClass)) {
      fail(file, `${stage} needs a one-line takeaway as its first element`);
    } else if (wordCount(first.text) > checklist.maxTakeawayWords) {
      fail(file, `${stage} takeaway is ${wordCount(first.text)} words; keep it to ${checklist.maxTakeawayWords}`);
    }
  }

  const transfer = dom.querySelector('[data-stage="transfer"]');
  const transferTake = transfer?.querySelector(".takeaway")?.text || "";
  if (!/try it yourself/i.test(transferTake)) {
    fail(file, 'transfer takeaway must invite a "Try it yourself" goal');
  }
  const recap = transfer?.querySelector("[data-recap]");
  if (!recap) fail(file, "transfer needs a one-sentence recap card");
  else if (sentenceCount(recap.text) !== 1) fail(file, "recap card must be one sentence");

  if (!dom.querySelector("[data-plain] [data-success]")) {
    fail(file, "plain-language line needs a success cue");
  }

  dom.querySelectorAll("[data-eq-slot] .eq").forEach((eq) => {
    if (hasAncestor(eq, (node) => marked(node, "data-deeper"))) return;
    if (DENSE_FORMULA.test(eq.text)) fail(file, "optional formulas belong in a collapsed Go deeper disclosure");
    const terms = eq.querySelectorAll("button.term");
    if (terms.length > checklist.maxCoreTerms) {
      fail(file, `core equation has ${terms.length} symbols; keep it to ${checklist.maxCoreTerms}`);
    }
    terms.forEach((btn) => {
      const gloss = (btn.getAttribute("data-gloss") || "").trim();
      if (!gloss) fail(file, `term ${btn.getAttribute("data-term") || "?"} needs a plain-word gloss`);
      else if (EARLY_JARGON.test(gloss)) fail(file, `gloss must be everyday words: ${gloss}`);
      else if (wordCount(gloss) > checklist.maxGlossWords) {
        fail(file, `gloss is too long (${wordCount(gloss)} words): ${gloss}`);
      }
    });
  });

  dom.querySelectorAll("[data-predict]").forEach((form, index) => {
    const stem = form.querySelector(".predict-q")?.text || "";
    if (EARLY_JARGON.test(stem)) fail(file, `predict ${index + 1} stem uses unexplained jargon`);
    const explain = (form.querySelector("[data-explain]")?.text || "").trim();
    if (!explain.startsWith("Because")) fail(file, `predict ${index + 1} explanation must start with Because`);
    if (sentenceCount(explain) !== 1) fail(file, `predict ${index + 1} Because line must be one sentence`);
    const show = form.querySelector("[data-apply]");
    if ((show?.text || "").trim() !== "Show me") fail(file, `predict ${index + 1} reveal button must say Show me`);
  });
}

const home = loadHtml("index.html");
checkDocument(home.file, home.dom);
if (home.dom.querySelector("body")?.getAttribute("data-ninti") !== "home") {
  fail(home.file, "home page must set data-ninti=home");
}
const principles = home.dom.querySelectorAll("[data-principle]");
if (principles.length < checklist.minPrinciplesOnHome) fail(home.file, "home page must introduce the harness principles");
const homeHtml = home.text;
const gridAt = homeHtml.indexOf("data-concept-grid");
const philosophyAt = homeHtml.indexOf("data-philosophy");
if (gridAt < 0 || philosophyAt < 0 || gridAt > philosophyAt) {
  fail(home.file, "concept cards must precede the philosophy section");
}
const cards = [...home.dom.querySelectorAll("[data-concept-card]")];
if (cards.length < checklist.concepts.length) fail(home.file, "home page is missing concept cards");
for (const concept of checklist.concepts) {
  const card = cards.find((anchor) => (anchor.getAttribute("href") || "").includes(concept.href));
  if (!card) fail(home.file, `home page has no card for ${concept.href}`);
  else if (!card.querySelector("svg")) fail(home.file, `card for ${concept.href} needs an SVG thumbnail`);
  else {
    const raw = card.toString();
    const nameAt = raw.indexOf("card-name");
    const hookAt = raw.indexOf("<h2");
    if (!card.querySelector("h2") || !card.querySelector(".card-name") || hookAt < 0 || nameAt < 0 || hookAt > nameAt) {
      fail(home.file, `card for ${concept.href} must lead with the question, then the concept name`);
    }
    const meta = card.querySelector(".card-meta")?.text || "";
    if (!meta.includes("~3 min") || !meta.includes("6 steps")) {
      fail(home.file, `card for ${concept.href} needs a ~3 min · 6 steps cue`);
    }
    if (/\b(linear algebra|analysis|calculus|statistics|epicycles?)\b/i.test(card.text)) {
      fail(home.file, `card for ${concept.href} leads with an academic label`);
    }
  }
}
const footer = home.dom.querySelector("footer");
const philosophy = home.dom.querySelector("[data-philosophy]");
if (!philosophy || !hasAncestor(philosophy, (node) => String(node.tagName || "").toLowerCase() === "footer")) {
  fail(home.file, "How a page thinks belongs in the footer");
}
if (!footer || ![...footer.querySelectorAll("a")].some((anchor) => (anchor.getAttribute("href") || "").includes("guide"))) {
  fail(home.file, "harness guide link belongs in the footer");
}
for (const concept of checklist.concepts) {
  const link = home.dom.querySelectorAll("a").some((anchor) => (anchor.getAttribute("href") || "").includes(concept.href));
  if (!link) fail(home.file, `home page does not link to ${concept.href}`);
  checkConcept(concept);
}

const guide = loadHtml("harness/guide.html");
checkDocument(guide.file, guide.dom);
if (guide.dom.querySelector("body")?.getAttribute("data-ninti") !== "guide") {
  fail(guide.file, "guide must set data-ninti=guide");
}

checkConcept({ id: "template", href: "templates/concept/" });

const css = fs.readFileSync(path.join(root, "assets/css/ninti.css"), "utf8");
if (!css.includes("grid-template-columns: repeat(6, minmax(0, 1fr))")) {
  fail(path.join(root, "assets/css/ninti.css"), "stage rail must lay out all 6 tabs on one row");
}
const instrumentBlocks = [...css.matchAll(/\.instrument\s*\{([^}]*)\}/g)].map((match) => match[1]);
if (!instrumentBlocks.length) fail(path.join(root, "assets/css/ninti.css"), "missing .instrument rule");
for (const block of instrumentBlocks) {
  if (/overflow\s*:\s*(auto|scroll)/.test(block)) {
    fail(path.join(root, "assets/css/ninti.css"), "instrument must not be an internal scroller");
  }
}
if (!css.includes(".is-revealing") || !css.includes(".hint-chip") || !css.includes("button.term")) {
  fail(path.join(root, "assets/css/ninti.css"), "missing reveal, hint, or term affordance styles");
}
if (!/\.stage-tab\s*\{[^}]*font-size:\s*13px/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "stage tabs must be at least 13px");
}
if (!/\.readout-item span\s*\{[^}]*font-size:\s*13px/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "readout labels must be at least 13px");
}
if (!/\.hint-chip,[\s\S]{0,500}?font-size:\s*13px/.test(css) || /\.hint-chip,[\s\S]{0,500}?position:\s*absolute/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "hint chips must be in-flow and at least 13px");
}
if (!css.includes(".gloss-chip") || !css.includes(".plain-line") || !css.includes(".success-badge")) {
  fail(path.join(root, "assets/css/ninti.css"), "missing gloss, plain-line, or success styles");
}
const runtime = fs.readFileSync(path.join(root, "assets/js/ninti.js"), "utf8");
for (const token of ["revealState", "paintReveal", "data-predict-next", "data-stage-meter", "data-eq-slot", "onScenario", "markSuccess", "data-from-stage", "eq-glosses"]) {
  if (!runtime.includes(token)) fail(path.join(root, "assets/js/ninti.js"), `runtime missing ${token}`);
}
const labels = fs.readFileSync(path.join(root, "assets/js/draw.js"), "utf8");
if (!labels.includes("Math.round") || !labels.includes("export function grabHandle")) {
  fail(path.join(root, "assets/js/draw.js"), "labels must snap to the device pixel grid and expose grabHandle");
}
if (!labels.includes("export function labeledSplitBar") || !labels.includes("Math.max(11")) {
  fail(path.join(root, "assets/js/draw.js"), "bar labels must stay apart and drag handles need a comfortable hit target");
}
for (const name of ["drawLabel", "drawAxis", "drawArrow", "layout"]) {
  if (!labels.includes(`export function ${name}`)) {
    fail(path.join(root, "assets/js/draw.js"), `missing shared helper ${name}`);
  }
}
if (!labels.includes("getComputedStyle") || !labels.includes("--paper-canvas") || !labels.includes("--grid")) {
  fail(path.join(root, "assets/js/draw.js"), "canvas helpers must read the shared CSS tokens");
}
if (!/clamp\(\s*2rem\s*,\s*4vw\s*,\s*3rem\s*\)/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "display headings must use clamp(2rem, 4vw, 3rem)");
}
if (!css.includes("grid-template-columns: minmax(0, 5fr) minmax(0, 7fr)")) {
  fail(path.join(root, "assets/css/ninti.css"), "concept shell must use a 5/7 split");
}
if (!/width:\s*min\(\s*(?:11[2-9]\d|1200)px/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "desktop container must be 1120–1200px wide");
}
if (!/appearance:\s*none/.test(css) || !css.includes("--pct") || !css.includes("tabular-nums")) {
  fail(path.join(root, "assets/css/ninti.css"), "sliders need a custom track and readouts need tabular figures");
}
if (!css.includes(".takeaway") || !/border-left:\s*2px solid var\(--accent\)/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "the stage takeaway must read as a pull-quote");
}
const conceptPages = [
  ...checklist.concepts.map((entry) => path.join(entry.href, "index.html")),
  "templates/concept/index.html",
];
for (const rel of conceptPages) {
  const html = fs.readFileSync(path.join(root, rel), "utf8");
  const styles = html.match(/<style[\s\S]*?<\/style>/gi) || [];
  for (const block of styles) {
    if (!/\[data-stage\]\s*\{\s*display:\s*block\s*!important\s*\}/.test(block)) {
      fail(path.join(root, rel), "page-specific CSS is not allowed; put shared rules in ninti.css");
    }
  }
  const sheets = [...html.matchAll(/<link[^>]*rel=["']stylesheet["'][^>]*>/gi)].map((match) => match[0]);
  if (sheets.some((sheet) => !sheet.includes("ninti.css"))) {
    fail(path.join(root, rel), "page-specific stylesheet");
  }
}

if (errors.length) {
  console.error(`Ninti check failed with ${errors.length} problem${errors.length === 1 ? "" : "s"}:\n`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Ninti check passed (${checklist.concepts.length} concept pages).`);
