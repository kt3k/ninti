/**
 * Structural, accessibility, and cognitive-harness checks.
 * Exits 1 on any failure. Prints one line per problem.
 *
 * Outcome checks stay across a redesign. Mechanism checks are the current
 * generation (v1) and are replaced only when a clean-slate round in
 * harness/PROCESS.md promotes a new shell. A comment on a mechanism
 * assertion names that generation and the outcome it serves.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "node-html-parser";
import { concepts as manifestConcepts, stageRoles } from "../assets/js/manifest.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checklist = JSON.parse(fs.readFileSync(path.join(root, "harness/checklist.json"), "utf8"));
const pages = manifestConcepts.map((concept) => ({
  id: concept.slug,
  href: `concepts/${concept.slug}/`,
  title: concept.title,
  concept,
}));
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

  // v2 mechanism: the selected step is the progress. The v1 meter bar is gone.
  // Outcome: the learner can see which of the six steps is current.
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
    // Outcome: the current idea stays with the picture. Later controls cannot bury it.
    // v2 mechanism: .narrative is the next sibling after [data-primary].
    const narrative = primary.nextElementSibling;
    const narrativeClass = narrative?.getAttribute?.("class") || "";
    if (!/\bnarrative\b/.test(narrativeClass)) {
      fail(file, "the stage panel must follow the primary control, before the equation and later controls");
    }
  }
  const lede = dom.querySelector("p.lede")?.text || "";
  if (sentenceCount(lede) !== 1) {
    fail(file, "the lede above the picture must be one sentence");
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
  checkInformationArchitecture(file, dom, entry, scriptText);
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
    if (hasAncestor(para, (node) => marked(node, "data-predict-stepper") || marked(node, "data-predict") || marked(node, "data-recap") || marked(node, "data-deeper") || marked(node, "data-more") || marked(node, "data-closure") || marked(node, "data-finding") || marked(node, "data-symbol-key"))) {
      continue;
    }
    const kind = para.getAttribute("class") || "";
    if (/\b(kicker|feedback|explain|predict-progress|hint-chip|hover-hint|takeaway|finding|action-cue|synthesis)\b/.test(kind)) continue;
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
const BARE_SYMBOL = /[Σ∑√∫λΛπΠµμσ∆Δ¬]|\bsin\b|\bcos\b/u;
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
      ".prompt, [data-plain], [data-hint], [data-hover-hint], .readout-item, .slider-row, .legend li, .seg button, .harm-picker, output, summary",
    );
    earlyBits.forEach((el) => {
      if (!visibleEarly(el)) return;
      if (EARLY_JARGON.test(el.text)) fail(file, `stage 1–2 control or readout uses jargon: ${el.text.trim().slice(0, 80)}`);
    });
    const onHook = (el) => {
      if (hiddenOnStage(el, "hook")) return false;
      const panel = el.closest?.("[data-stage]");
      return !panel || panel.getAttribute("data-stage") === "hook";
    };
    const hookReadouts = [...instrument.querySelectorAll(".readout-item")].filter(onHook);
    if (hookReadouts.length > checklist.maxHookReadouts) {
      fail(file, `stage 1 shows ${hookReadouts.length} readouts; keep ${checklist.maxHookReadouts}`);
    }
    const hookRanges = [...instrument.querySelectorAll('input[type="range"]')].filter(onHook);
    if (hookRanges.length > checklist.maxHookRanges) {
      fail(file, `stage 1 shows ${hookRanges.length} sliders; keep a single primary control`);
    }
    const extras = [...instrument.querySelectorAll('input[type="range"], .seg, .harm-picker, .control-grid, button')].filter(
      (el) =>
        !hasAncestor(el, (node) => marked(node, "data-primary") || marked(node, "data-eq-slot") || marked(node, "data-more") || marked(node, "data-deeper") || /\bnarrative\b/.test(node.getAttribute?.("class") || "")) &&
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
    // Outcome: a sum, a root, or a sine is not left unexplained beside the glossed symbols.
    let residue = eq.text;
    for (const btn of eq.querySelectorAll("button.term")) {
      const token = btn.text;
      const at = residue.indexOf(token);
      if (at >= 0) residue = `${residue.slice(0, at)}${residue.slice(at + token.length)}`;
    }
    if (BARE_SYMBOL.test(residue)) {
      fail(file, `equation leaves a symbol without a plain-word gloss: ${residue.replace(/\s+/g, " ").trim()}`);
    }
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

const IMPERATIVE_FINDING =
  /^(guess|drag|press|draw|switch|try|tap|set|slide|make|look|answer|add|choose|build|raise|scrub|use|show|click|hover|pick|turn|keep|send|put|move|watch|open|play)\b/i;

function normText(text) {
  return String(text || "").replace(/\s+/g, " ").trim().toLowerCase();
}

function containsPhrase(hay, needle) {
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|\\b)${escaped}(?:\\b|$)`, "i").test(hay);
}

function visibleOnStage(el, stageName) {
  if (hiddenOnStage(el, stageName)) return false;
  const panel = el.closest?.("[data-stage]");
  if (panel && panel.getAttribute("data-stage") !== stageName) return false;
  let node = el;
  while (node && node !== panel) {
    if (typeof node.hasAttribute === "function" && node.hasAttribute("hidden")) return false;
    node = node.parentNode;
  }
  return true;
}

function promptMap(scriptText) {
  const match = scriptText.match(/const prompts = \{([\s\S]*?)\n\};/);
  const out = {};
  if (!match) return out;
  for (const line of match[1].split("\n")) {
    const found = line.match(/^\s*(hook|intuition|bridge|formal|predict|transfer):\s*"([^"]*)"/);
    if (found) out[found[1]] = found[2];
  }
  return out;
}

function stageCopy(panel) {
  if (!panel) return { h2: "", prose: "" };
  const h2 = panel.querySelector("h2")?.text || "";
  const chunks = [];
  for (const para of panel.querySelectorAll("p")) {
    if (hasAncestor(para, (node) => marked(node, "data-predict-stepper") || marked(node, "data-predict") || marked(node, "data-recap") || marked(node, "data-closure") || marked(node, "data-finding") || marked(node, "data-deeper") || marked(node, "data-more") || marked(node, "data-symbol-key"))) {
      continue;
    }
    const kind = para.getAttribute("class") || "";
    if (/\b(kicker|feedback|explain|predict-progress|hint-chip|hover-hint|takeaway|finding|action-cue|synthesis)\b/.test(kind)) continue;
    chunks.push(para.text.replace(/\s+/g, " ").trim());
  }
  return { h2, prose: chunks.filter(Boolean).join(" ") };
}

function controlLabels(dom, stageName) {
  const labels = [];
  const take = (el) => {
    if (!el || !visibleOnStage(el, stageName)) return;
    if (el.closest?.("[data-eq-slot]") || el.closest?.("[data-predict]") || el.closest?.(".stage-actions") || el.closest?.(".narrative")) return;
    const text = el.text.replace(/\s+/g, " ").trim();
    if (text) labels.push(text);
  };
  dom.querySelectorAll("#instrument [data-hint]").forEach(take);
  dom.querySelectorAll("#instrument button").forEach(take);
  dom.querySelectorAll("#instrument .readout-item > span").forEach(take);
  dom.querySelectorAll("#instrument .slider-row > span").forEach(take);
  return labels;
}

function checkInformationArchitecture(file, dom, entry, scriptText) {
  const topbar = dom.querySelector("header.topbar");
  if (topbar && /\bHarness\b/.test(topbar.text)) {
    fail(file, "Harness does not belong in the learner header");
  }
  const crumb = dom.querySelector("[data-breadcrumb]");
  if (!crumb) fail(file, "missing breadcrumb");
  else if (!/\bNinti\b/.test(crumb.text)) fail(file, "breadcrumb must start at Ninti");
  const switcher = dom.querySelector("details[data-concept-switcher]");
  if (!switcher) fail(file, "missing concept switcher");
  else if (switcher.querySelectorAll("a").length < manifestConcepts.length) {
    fail(file, "concept switcher must list every concept");
  }
  const authors = dom.querySelector("[data-for-authors]");
  if (!authors || !hasAncestor(authors, (node) => String(node.tagName || "").toLowerCase() === "footer")) {
    fail(file, "author links belong in a For authors footer row");
  } else if (!/for authors/i.test(authors.text)) {
    fail(file, "author row must say For authors");
  }
  if (!dom.querySelector("footer")?.text.includes("Progress stays in your browser; nothing is sent.")) {
    fail(file, "privacy note must say progress stays in the browser");
  }

  for (const role of stageRoles) {
    const tab = dom.querySelector(`[data-stage-tab="${role.id}"]`);
    const label = tab?.querySelector(".stage-role")?.text.trim();
    if (label !== role.role) fail(file, `stage ${role.id} role must be ${role.role}`);
    if (!tab?.querySelector(".stage-topic")?.text.trim()) fail(file, `stage ${role.id} needs a topic label`);
  }

  for (const stage of checklist.stages) {
    const finding = dom.querySelector(`[data-stage="${stage}"] [data-finding]`);
    const text = finding?.text.replace(/\s+/g, " ").trim() || "";
    if (!text) fail(file, `${stage} needs one learned finding`);
    else if (IMPERATIVE_FINDING.test(text)) fail(file, `${stage} finding is an instruction, not an insight: ${text}`);
    else if (sentenceCount(text) !== 1) fail(file, `${stage} finding must be one sentence`);
  }

  dom.querySelectorAll("[data-predict]").forEach((form, index) => {
    const cue = form.querySelector("[data-action-cue]");
    if (!cue || !cue.closest(".row-actions")) {
      fail(file, `predict ${index + 1} needs a Check cue in the same row as the buttons`);
    } else {
      const text = cue.text.trim();
      if (!/\bCheck\b/.test(text) || /show me/i.test(text)) {
        fail(file, `predict ${index + 1} cue must say Check while that button is the action`);
      }
    }
  });

  const prompts = promptMap(scriptText);
  for (const stage of checklist.stages) {
    const said = prompts[stage] || "";
    if (/show me/i.test(said)) fail(file, `${stage} prompt says Show me away from that button`);
    const copy = stageCopy(dom.querySelector(`[data-stage="${stage}"]`));
    const labels = controlLabels(dom, stage);
    const seen = new Map();
    for (const label of labels) {
      const key = normText(label);
      if (seen.has(key)) fail(file, `${stage} repeats control copy "${label}"`);
      else seen.set(key, label);
      if (key.split(" ").filter(Boolean).length < 2) continue;
      const hay = `${said} ${copy.h2} ${copy.prose}`;
      if (containsPhrase(hay, label)) {
        fail(file, `${stage} repeats "${label}" in the prompt or the stage copy`);
      }
    }
    if (normText(copy.h2) && normText(said) && normText(copy.h2) === normText(said)) {
      fail(file, `${stage} heading repeats the instrument prompt`);
    }
  }

  const key = dom.querySelector("[data-symbol-key]");
  if (!key) fail(file, "missing symbol key");
  else if ((key.getAttribute("data-from-stage") || key.getAttribute("data-reveal")) !== "bridge") {
    fail(file, "symbol key must be reachable from stage 3 onward");
  }
  const instrumentEl = dom.querySelector("#instrument");
  const slot = instrumentEl?.querySelector("[data-eq-slot]");
  if (key && instrumentEl && slot) {
    const kids = [...instrumentEl.childNodes].filter((child) => child.tagName);
    const slotAt = kids.indexOf(slot);
    const keyAt = kids.indexOf(key);
    if (key.parentNode !== instrumentEl || slotAt < 0 || keyAt !== slotAt + 1) {
      fail(file, "symbol key must sit in the instrument, directly under the equation");
    }
  }
  if (entry.id === "bayes" && key) {
    const text = key.text;
    if (!/\bH is\b/.test(text) || !/\bD is\b/.test(text)) fail(file, "Bayes symbol key must define H and D");
    if (!text.includes("P(H|D)") || !text.includes("P(D)")) {
      fail(file, "Bayes symbol key must show P(H|D) alongside P(D)");
    }
  }
  if (entry.id === "derivative") {
    const lede = dom.querySelector(".lede")?.text || "";
    const kicker = dom.querySelector(".kicker")?.text || "";
    if (/trail/i.test(kicker)) fail(file, "define the trail metaphor before a heading uses it");
    if (!/the curve is a trail/i.test(lede)) fail(file, "the lede must introduce the trail metaphor");
  }

  // Outcome: a learner can name the page, get home, and leave without author vocabulary.
  const h1 = dom.querySelector("h1")?.text.trim() || "";
  const title = dom.querySelector("title")?.text.trim() || "";
  if (title !== `${h1} — Ninti`) fail(file, "title must be the h1 followed by — Ninti");
  const brand = dom.querySelector("a.brand");
  if (brand?.getAttribute("aria-label") !== "Ninti, home") {
    fail(file, "the Ninti mark must say it is the way home");
  }
  const summary = switcher?.querySelector("summary");
  if (!summary?.text.includes("Concepts")) {
    fail(file, "concept switcher needs an accessible name");
  }
  const learner = learnerSurface(dom);
  if (/\b(harness|template|rubric)\b/i.test(learner)) {
    fail(file, "learner copy uses an author word; keep it in the author row");
  }
  if (/\bstage\s+\d/i.test(learner)) {
    fail(file, "learner copy must not number a stage; the count says Step");
  }
  const description = dom.querySelector('meta[name="description"]')?.getAttribute("content") || "";
  if (/\b(harness|template|rubric)\b/i.test(description) || /\bstage\s+\d/i.test(description)) {
    fail(file, "the meta description uses an author word");
  }

  const closure = dom.querySelector('[data-stage="transfer"] [data-closure]');
  if (!closure) fail(file, "stage 6 needs a closure block");
  else {
    const synthesis = closure.querySelector("[data-synthesis]")?.text.replace(/\s+/g, " ").trim() || "";
    if (!synthesis || sentenceCount(synthesis) !== 1) fail(file, "closure needs a one-sentence synthesis");
    const done = closure.querySelector("[data-done]")?.text.replace(/\s+/g, " ").trim() || "";
    if (done !== "You finished this explainer.") fail(file, "closure must say you finished this explainer");
    const next = closure.querySelector("[data-next-concept]");
    const nextLabel = next?.text.trim() || "";
    if (!next || (!/^Next: /.test(nextLabel) && !/^Start again: /.test(nextLabel))) {
      fail(file, "closure needs a Next: or Start again: concept link");
    }
    const replay = closure.querySelector("[data-replay]");
    if (!replay || replay.text.trim() !== "Replay from the start") fail(file, "closure needs Replay from the start");
    const library = [...closure.querySelectorAll("a")].find((anchor) => anchor.text.includes("All explainers"));
    if (!library) fail(file, "closure needs an All explainers link");
    const related = [...closure.querySelectorAll("[data-related] a")];
    if (related.length < 2 || related.length > 3) fail(file, "closure needs 2 or 3 related concept links");
    if (related.some((anchor) => !/related/i.test(anchor.text))) {
      fail(file, "related links must say Related");
    }
    if (entry.concept) {
      const concept = entry.concept;
      if (!description.includes(concept.title)) fail(file, "meta description must include the manifest title");
      if (h1 !== concept.title) fail(file, "h1 must be the manifest title");
      if (synthesis !== concept.synthesis) fail(file, "synthesis must match the manifest");
      if (!crumb?.text.includes(concept.domain) || !crumb?.text.includes(concept.title)) {
        fail(file, "breadcrumb must read Ninti, the domain, and the concept title");
      }
      if (!crumb?.text.includes(`${concept.order} of ${manifestConcepts.length}`)) {
        fail(file, "breadcrumb needs the position in the sequence");
      }
      if (!summary?.text.includes(`${concept.order} of ${manifestConcepts.length}`)) {
        fail(file, "concept switcher summary must show the position");
      }
      const current = [...switcher.querySelectorAll("a")].filter((anchor) => anchor.getAttribute("aria-current") === "page");
      if (current.length !== 1 || !(current[0].getAttribute("href") || "").includes(`${concept.slug}/`)) {
        fail(file, "concept switcher must mark the current page");
      }
      stageRoles.forEach((role, index) => {
        const topic = dom.querySelector(`[data-stage-tab="${role.id}"] .stage-topic`)?.text.trim();
        if (topic !== concept.topics[index]) fail(file, `stage ${role.id} topic must be ${concept.topics[index]}`);
      });
      const onward = conceptBy(concept.next);
      const nextHref = next?.getAttribute("href") || "";
      const wraps = onward.order < concept.order;
      if (!nextHref.includes(`${concept.next}/`) || !next.text.includes(onward.title)) {
        fail(file, `onward link must name ${onward.title}`);
      }
      if (wraps) {
        if (!/^Start again: /.test(nextLabel)) fail(file, "a loop back to an earlier concept says Start again");
        if (next.classList?.contains?.("btn-primary") || /\bbtn-primary\b/.test(next.getAttribute("class") || "")) {
          fail(file, "the library, not the loop, is the primary way out of the last concept");
        }
        if (!/\bbtn-primary\b/.test(library.getAttribute("class") || "")) {
          fail(file, "the last concept leads back to all explainers");
        }
      } else if (!/^Next: /.test(nextLabel)) {
        fail(file, `next link must be Next: ${onward.title}`);
      } else if (!/\bbtn-primary\b/.test(next.getAttribute("class") || "")) {
        fail(file, "the next concept is the primary way onward");
      }
      for (const slug of concept.related) {
        const link = related.find((anchor) => (anchor.getAttribute("href") || "").includes(`${slug}/`));
        if (!link || !link.text.includes(conceptBy(slug).title)) {
          fail(file, `related link for ${slug} is missing or mistitled`);
        }
      }
      const listed = [...switcher.querySelectorAll("a")].map((anchor) => anchor.getAttribute("href") || "");
      manifestConcepts.forEach((item, index) => {
        if (!listed[index] || !listed[index].includes(`${item.slug}/`)) {
          fail(file, "concept switcher must follow the manifest order");
        }
      });
    }
  }
}

function learnerSurface(dom) {
  const authors = dom.querySelector("[data-for-authors]");
  const authorText = authors?.text || "";
  let text = dom.querySelector("body")?.text || "";
  if (authorText) text = text.split(authorText).join(" ");
  return text;
}

function conceptBy(slug) {
  return manifestConcepts.find((concept) => concept.slug === slug);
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
if (cards.length < pages.length) fail(home.file, "home page is missing concept cards");
if (checklist.concepts.map((concept) => concept.id).join() !== pages.map((concept) => concept.id).join()) {
  fail(path.join(root, "harness/checklist.json"), "checklist concept order must match assets/js/manifest.js");
}
const manifestFile = path.join(root, "assets/js/manifest.js");
if (manifestConcepts.length !== 5) fail(manifestFile, "the manifest must list 5 concepts");
const slugs = new Set(manifestConcepts.map((concept) => concept.slug));
manifestConcepts.forEach((concept, index) => {
  if (concept.order !== index + 1) fail(manifestFile, `${concept.slug} order must be ${index + 1}`);
  if (!slugs.has(concept.next)) fail(manifestFile, `${concept.slug} next slug does not resolve`);
  if (!Array.isArray(concept.related) || concept.related.length < 2 || concept.related.length > 3) {
    fail(manifestFile, `${concept.slug} needs 2 or 3 related slugs`);
  }
  for (const related of concept.related || []) {
    if (!slugs.has(related) || related === concept.slug) {
      fail(manifestFile, `${concept.slug} related slug ${related} does not resolve`);
    }
  }
  if (!fs.existsSync(path.join(root, "concepts", concept.slug, "index.html"))) {
    fail(manifestFile, `missing page for ${concept.slug}`);
  }
});
if (!home.text.includes("Progress stays in your browser; nothing is sent.")) {
  fail(home.file, "privacy note must say progress stays in the browser");
}
const homeH1 = home.dom.querySelector("h1")?.text.trim() || "";
const homeTitle = home.dom.querySelector("title")?.text.trim() || "";
if (homeTitle !== `${homeH1} — Ninti`) fail(home.file, "home title must be the h1 followed by — Ninti");
const homeDesc = home.dom.querySelector('meta[name="description"]')?.getAttribute("content") || "";
if (!homeDesc.includes(homeH1) || /\b(harness|template|rubric)\b/i.test(homeDesc)) {
  fail(home.file, "home description must repeat the h1 and stay free of author words");
}
const homeLearner = learnerSurface(home.dom);
if (/\b(harness|template|rubric)\b/i.test(homeLearner) || /\bstage\s+\d/i.test(homeLearner)) {
  fail(home.file, "home copy uses an author word outside the author row");
}
const homeBrand = home.dom.querySelector("a.brand");
if (homeBrand?.getAttribute("aria-label") !== "Ninti, home") {
  fail(home.file, "the Ninti mark must say it is the way home");
}
const homeNav = home.dom.querySelector("[data-concept-grid]");
if (String(homeNav?.tagName || "").toLowerCase() !== "nav" || homeNav?.getAttribute("aria-label") !== "Explainers") {
  fail(home.file, "the concept row must be a navigation landmark named Explainers");
}
const homeScript = home.dom.querySelector("script[type='module'], script[type=module]");
if (!homeScript?.getAttribute("src")?.endsWith("assets/js/home.js")) {
  fail(home.file, "home page must load assets/js/home.js for local progress");
}
pages.forEach((concept, index) => {
  const card = cards[index];
  if (card?.getAttribute("data-concept-slug") !== concept.id) {
    fail(home.file, `card ${index + 1} must be ${concept.id}`);
  }
});
for (const concept of pages) {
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
    const spec = concept.concept;
    const meta = card.querySelector(".card-meta")?.text || "";
    const domain = card.querySelector(".card-domain")?.text || "";
    if (!domain.includes(spec.domain) || !domain.includes(String(spec.order))) {
      fail(home.file, `card for ${concept.href} needs its domain and sequence number`);
    }
    if (spec.order === 1 && !domain.includes("Start here")) {
      fail(home.file, "the first concept needs a Start here badge");
    }
    if (spec.order !== 1 && /Start here/.test(card.text)) {
      fail(home.file, `only the first concept wears Start here (${concept.href})`);
    }
    if (!meta.includes(spec.domain) || !meta.includes(spec.level) || !meta.includes(`~${spec.minutes} min`)) {
      fail(home.file, `card for ${concept.href} needs domain, level, and its own minute cue`);
    }
    if (meta.includes("6 steps")) fail(home.file, `card for ${concept.href} still uses the identical 6 steps boilerplate`);
    if (!card.querySelector("[data-card-progress]")) {
      fail(home.file, `card for ${concept.href} needs a progress slot`);
    }
    const lead = `${card.querySelector("h2")?.text || ""} ${card.querySelector(".card-name")?.text || ""}`;
    if (/\b(linear algebra|analysis|calculus|statistics|epicycles?)\b/i.test(lead)) {
      fail(home.file, `card for ${concept.href} leads with an academic label`);
    }
    if (card.querySelector("h2")?.text.trim() !== spec.question) {
      fail(home.file, `card question for ${concept.href} must match the manifest`);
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
for (const concept of pages) {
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
for (const token of ["revealState", "paintReveal", "data-predict-next", "data-eq-slot", "onScenario", "markSuccess", "data-from-stage", "gloss-chip", "data-replay", "is-visited", "ninti-progress", "paintCardProgress", "scrollStageIntoView"]) {
  if (!runtime.includes(token)) fail(path.join(root, "assets/js/ninti.js"), `runtime missing ${token}`);
}
// Outcome: saved progress opens the same step the card names.
if (!runtime.includes("Resume ·") || !runtime.includes("Completed ✓") || !runtime.includes("stageRoles")) {
  fail(path.join(root, "assets/js/ninti.js"), "progress must name the step's role and open that step");
}
if (!runtime.includes("Step ${index + 1} of ${STAGES.length}")) {
  fail(path.join(root, "assets/js/ninti.js"), "the step count must say Step, not Stage");
}
if (stageRoles.map((role) => role.id).join() !== checklist.stages.join()) {
  fail(manifestFile, "stage roles must follow the stage order");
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
// v2 mechanism: one column, picture first. Replaces the v1 5/7 split.
// Outcome: the gesture and the picture stay in one reading order.
if (!/\.shell\s*\{[^}]*flex-direction:\s*column/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "concept shell must be a single canvas-first column");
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
// Outcome: learner-facing labels stay readable. The compact header kicker is 13px, not a sub-floor size.
if (!/body\[data-ninti="concept"\] \.kicker\s*\{[^}]*font-size:\s*13px/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "the concept kicker must be at least 13px");
}
// Outcome: rust is the one action. Kickers are quiet labels.
if (/\.kicker\s*\{[^}]*color:\s*var\(--accent/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "kickers are quiet labels, not rust");
}
// Outcome: stage sentences stay a comfortable measure. v2 mechanism: prose caps at 40rem under the full-bleed picture.
if (!/\.prose\s*\{[^}]*max-width:\s*40rem/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "stage prose needs a 40rem measure");
}
// Outcome: text sliding under the sticky picture is not sliced on a hairline.
// v2 mechanism: one paper fade, painted inside the sticky box at every width.
if (!/\.instrument > \.canvas-frame::after[\s\S]{0,500}?bottom:\s*0/.test(css) || !/linear-gradient\(to bottom, var\(--paper-canvas\), transparent\)/.test(css) || !css.includes("--picture-fade")) {
  fail(path.join(root, "assets/css/ninti.css"), "the sticky picture needs a paper fade inside its own box");
}
if (/animation-timeline:\s*scroll/.test(css) || /picture-veil/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "the paper fade must not grow with scroll or hang outside the picture");
}
// Outcome: landing thumbnails keep a 16:9 frame. A short viewport must not crush that ratio.
if (!/\.concept-thumb\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*9/.test(css) || /concept-thumb\s*\{[^}]*max-height:\s*(?:13vh|min\(148px)/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "landing thumbnails must stay 16:9");
}
if (!runtime.includes("data-next-concept") || !/continueBtn/.test(runtime)) {
  fail(path.join(root, "assets/js/ninti.js"), "one rust button: Predict, Continue, the instrument action, or the closure Next");
}
const conceptPages = [
  ...pages.map((entry) => path.join(entry.href, "index.html")),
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

const homeAuthors = home.dom.querySelector("[data-for-authors]");
if (!homeAuthors || !hasAncestor(homeAuthors, (node) => String(node.tagName || "").toLowerCase() === "footer")) {
  fail(home.file, "For authors belongs in the footer, apart from the learner note");
}
const guideLinks = [...guide.dom.querySelectorAll("a")]
  .map((anchor) => anchor.getAttribute("href") || "")
  .filter((href) => href.includes("concepts/"));
manifestConcepts.forEach((concept, index) => {
  if (!guideLinks[index]?.includes(`concepts/${concept.slug}/`)) {
    fail(guide.file, `guide concept list must follow the manifest, missing ${concept.slug} at ${index + 1}`);
  }
});
if (!css.includes(".title-lockup") || !css.includes(".concept-switcher") || !css.includes(".closure") || !css.includes(".card-domain") || !css.includes(".for-authors") || !css.includes(".stage-role") || !css.includes(".symbol-line") || !css.includes(".done")) {
  fail(path.join(root, "assets/css/ninti.css"), "missing wayfinding, closure, or symbol-line styles");
}
if (!css.includes(".concept-switcher summary::after")) {
  fail(path.join(root, "assets/css/ninti.css"), "the concept switcher needs a disclosure marker");
}
if (!/@media\s*\(\s*max-width:\s*540px\s*\)[\s\S]*?\.concept-grid\s*\{[^}]*grid-template-columns:\s*1fr/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "landing cards must stack in one column below 540px");
}
if (!/@media\s*\(\s*max-width:\s*640px\s*\)[\s\S]*?min-height:\s*44px/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "touch viewports need a 44px target floor");
}
// Outcome: the picture stays with the stage at every width, including a phone.
// v2 mechanism: one sticky rule, not a second copy inside a breakpoint.
if (!/\.instrument > \.canvas-frame,\s*\.instrument > \.stack\s*\{[^}]*position:\s*sticky/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "the picture must stay sticky with the stage");
}
if (!css.includes("touch-action: none") || !css.includes("touch-action: pan-y")) {
  fail(path.join(root, "assets/css/ninti.css"), "drag canvases need touch-action none and the others pan-y");
}
// Outcome: a vertical swipe on a slider scrolls the page. The value still tracks a horizontal drag.
if (!/input\[type="range"\]\s*\{[^}]*touch-action:\s*pan-y/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "range inputs need touch-action pan-y so a vertical swipe can scroll");
}
// Outcome: closure links are anchors. min-height only applies once .btn is a flex box.
if (!/\.btn\s*\{[^}]*display:\s*inline-flex/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "buttons need inline-flex so an anchor target can reach 44px");
}
if (!/@media\s*\(\s*max-width:\s*640px\s*\)[\s\S]*?\.brand\s*\{[^}]*min-height:\s*44px/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "the home mark needs a 44px target on a phone");
}
// Outcome: a short canvas still shows every band. v2 mechanism: fitBands.
const crowd = fs.readFileSync(path.join(root, "concepts/central-limit/main.js"), "utf8");
if (!labels.includes("export function fitBands") || !crowd.includes("fitBands(")) {
  fail(path.join(root, "assets/js/draw.js"), "canvas bands must be fitted with fitBands so the last caption stays inside");
}
if (!/\.eq\s*\{[^}]*font-size:\s*clamp\(/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "equations need a fluid clamp() size");
}
if (!/@media\s*\(\s*max-width:\s*640px\s*\)[\s\S]*?\.harm-picker\s*\{[^}]*repeat\(6/.test(css)) {
  fail(path.join(root, "assets/css/ninti.css"), "a dense picker must wrap into rows of 6 on a narrow screen");
}

if (errors.length) {
  console.error(`Ninti check failed with ${errors.length} problem${errors.length === 1 ? "" : "s"}:\n`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Ninti check passed (${pages.length} concept pages).`);
