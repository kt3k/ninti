/**
 * Load every public page in headless Chrome.
 * Fails on console errors, broken requests, overflow, a blank canvas,
 * or a stage / slider / prediction control that does not respond.
 *
 * Console errors, overflow, and a blank or unresponsive picture are outcome
 * checks and stay. Assertions about the v2 canvas-first studio (one column,
 * a six-step rail, the symbol line under the equation, the sticky phone
 * canvas) are the current generation. They replace the v1 card, meter, and
 * "So far" log.
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = 4179;
const shotDir = path.join(root, ".smoke");
fs.mkdirSync(shotDir, { recursive: true });

const chrome = ["/usr/bin/google-chrome-stable", "/usr/local/bin/google-chrome"].find((candidate) => fs.existsSync(candidate));
if (!chrome) {
  console.error("Chrome is not installed; smoke test cannot run.");
  process.exit(1);
}

const server = spawn(process.execPath, ["tools/serve.mjs", String(port)], {
  cwd: root,
  stdio: ["ignore", "pipe", "pipe"],
});

function waitForServer() {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("static server did not start")), 8000);
    const onData = (chunk) => {
      if (String(chunk).includes("http://")) {
        clearTimeout(timer);
        resolve();
      }
    };
    server.stdout.on("data", onData);
    server.stderr.on("data", (chunk) => {
      clearTimeout(timer);
      reject(new Error(String(chunk)));
    });
    server.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`server exited ${code}`));
    });
  });
}

const checklist = JSON.parse(fs.readFileSync(path.join(root, "harness/checklist.json"), "utf8"));

const pages = [
  { path: "/", name: "home", concept: false },
  { path: "/harness/guide.html", name: "guide", concept: false },
  { path: "/concepts/bayes/", name: "bayes", concept: true },
  { path: "/concepts/fourier/", name: "fourier", concept: true },
  { path: "/concepts/eigenvectors/", name: "eigenvectors", concept: true },
  { path: "/concepts/derivative/", name: "derivative", concept: true },
  { path: "/concepts/central-limit/", name: "central-limit", concept: true },
];

const failures = [];

function note(message) {
  failures.push(message);
  console.error(message);
}

async function exercise(page, item) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("requestfailed", (req) => {
    const url = req.url();
    if (url.startsWith("data:")) return;
    errors.push(`request failed ${url} ${req.failure()?.errorText || ""}`);
  });
  const response = await page.goto(`http://127.0.0.1:${port}${item.path}`, { waitUntil: "networkidle0" });
  if (!response || response.status() !== 200) note(`${item.name}: HTTP ${response?.status()}`);
  await page.evaluate(() => document.fonts.ready);
  if (item.concept || item.name === "home") {
    const named = await page.evaluate(() => {
      const h1 = document.querySelector("h1")?.textContent.trim() || "";
      const authors = document.querySelector("[data-for-authors]")?.innerText || "";
      const learner = document.body.innerText.replace(authors, "");
      return {
        h1,
        title: document.title.trim(),
        stageNum: /\bstage\s+\d/i.test(learner),
        harness: /\b(harness|template|rubric)\b/i.test(learner),
      };
    });
    if (named.title !== `${named.h1} — Ninti`) {
      note(`${item.name}: title does not match the h1 (${named.title})`);
    }
    if (named.stageNum || named.harness) {
      note(`${item.name}: learner copy uses an author word`);
    }
  }
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
  );
  if (overflow) note(`${item.name}: horizontal overflow at ${page.viewport()?.width}px`);

  if (!item.concept) {
    await page.screenshot({ path: path.join(shotDir, `${item.name}.png`), fullPage: true });
    for (const error of errors) note(`${item.name}: ${error}`);
    return;
  }

  await page.waitForSelector("canvas");
  const blank = await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let colored = 0;
    for (let i = 0; i < data.length; i += 16) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (Math.abs(r - g) + Math.abs(g - b) > 12) colored += 1;
    }
    return colored < 8 || width < 10 || height < 10;
  });
  if (blank) note(`${item.name}: canvas looks blank`);

  await page.click('[data-stage-tab="bridge"]');
  const hookHidden = await page.$eval('section[data-stage="hook"]', (el) => el.hidden);
  const bridgeOpen = await page.$eval('[data-stage="bridge"]', (el) => !el.hidden);
  if (!hookHidden || !bridgeOpen) note(`${item.name}: stage switch failed`);

  const hot = await page.evaluate(async () => {
    const term = document.querySelector('.eq [data-term]');
    term.focus();
    term.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    return document.documentElement.dataset.hotTerm || "";
  });
  if (!hot) note(`${item.name}: hovering a symbol did not link the picture`);

  const moved = await page.evaluate(() => {
    const input = [...document.querySelectorAll('input[type="range"]')].find((el) => el.offsetParent !== null);
    if (!input) return false;
    const before = input.value;
    input.value = String(Number(input.min) + Number(input.step || 1));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return input.value !== before;
  });
  if (!moved) note(`${item.name}: visible slider did not move`);

  await page.click('[data-stage-tab="predict"]');
  const predicted = await page.evaluate(() => {
    const form = document.querySelector("[data-predict]");
    const answer = form.dataset.answer;
    const choice = form.querySelector(`input[value="${answer}"]`);
    choice.click();
    form.requestSubmit();
    const feedback = form.querySelector("[data-feedback]");
    return !feedback.hidden && feedback.dataset.state === "correct";
  });
  if (!predicted) note(`${item.name}: prediction challenge did not resolve`);

  if (item.name === "fourier") {
    await page.click("#play");
    await new Promise((resolve) => setTimeout(resolve, 250));
    await page.click("#play");
  }
  if (item.name === "eigenvectors") {
    const box = await page.$("#plane");
    const rect = await box.boundingBox();
    await page.mouse.move(rect.x + rect.width * 0.62, rect.y + rect.height * 0.4);
    await page.mouse.down();
    await page.mouse.move(rect.x + rect.width * 0.7, rect.y + rect.height * 0.55, { steps: 6 });
    await page.mouse.up();
  }
  if (item.name === "central-limit") {
    await page.click("#draw-one");
    await new Promise((resolve) => setTimeout(resolve, 900));
    await page.click("#draw-many");
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  if (item.name === "derivative") {
    await page.click('[data-stage-tab="formal"]');
    await page.click('[data-mode="area"]');
  }

  await page.screenshot({ path: path.join(shotDir, `${item.name}.png`) });
  for (const error of errors) note(`${item.name}: ${error}`);
}

function watch(page) {
  const errors = [];
  const onPage = (error) => errors.push(`pageerror: ${error.message}`);
  const onConsole = (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  };
  page.on("pageerror", onPage);
  page.on("console", onConsole);
  return {
    errors,
    stop() {
      page.off("pageerror", onPage);
      page.off("console", onConsole);
    },
  };
}

async function assertInstrument(page, label) {
  const fit = await page.evaluate(() => {
    const instrument = document.querySelector("#instrument");
    const stack = document.querySelector("#instrument > .stack");
    const frame = stack || document.querySelector("#instrument .canvas-frame");
    const primary = document.querySelector("[data-primary]");
    const style = getComputedStyle(instrument);
    const fr = frame.getBoundingClientRect();
    const pr = primary.getBoundingClientRect();
    const ir = instrument.getBoundingClientRect();
    const tabs = [...document.querySelectorAll("[data-stage-tab]")];
    const tops = tabs.map((tab) => Math.round(tab.getBoundingClientRect().top));
    return {
      overflow: style.overflowY,
      scrollGap: instrument.scrollHeight - instrument.clientHeight,
      height: ir.height,
      viewport: window.innerHeight,
      frameTop: fr.top,
      frameBottom: fr.bottom,
      primaryTop: pr.top,
      primaryBottom: pr.bottom,
      frameHeight: fr.height,
      tabTops: tops,
      plainTop: document.querySelector("[data-plain]")?.getBoundingClientRect().top ?? -1,
      plainBottom: document.querySelector("[data-plain]")?.getBoundingClientRect().bottom ?? -1,
    };
  });
  if (fit.overflow === "auto" || fit.overflow === "scroll") note(`${label}: instrument is a nested scroller`);
  if (fit.scrollGap > 4 && fit.overflow !== "visible") note(`${label}: instrument clips or scrolls (${fit.scrollGap}px)`);
  // v2 mechanism: six single-word steps share one row. Outcome: wayfinding without a second column.
  if (new Set(fit.tabTops).size !== 1 || fit.tabTops.length !== 6) note(`${label}: stage steps are not on one row`);
  return fit;
}

async function designPass(page, label) {
  const design = await page.evaluate(() => {
    const shown = (el) => el && !el.closest("[hidden]") && el.getClientRects().length > 0;
    const probe = document.createElement("button");
    probe.className = "btn btn-primary";
    probe.style.cssText = "position:absolute;left:-9999px;top:0";
    document.body.appendChild(probe);
    const accent = getComputedStyle(probe).backgroundColor;
    probe.remove();
    const primaries = [...document.querySelectorAll("button")].filter((el) => shown(el) && getComputedStyle(el).backgroundColor === accent).map((el) => el.textContent.trim().slice(0, 32));
    const nested = [...document.querySelectorAll("#instrument *")].filter((el) => {
      // The stage panel lives in the instrument so the idea stays with the picture.
      // Its question card is not a second instrument.
      if (!shown(el) || el.closest(".narrative") || el.matches("button, input, select, textarea, .seg, .harm-picker")) return false;
      const style = getComputedStyle(el);
      const sides = ["Top", "Right", "Bottom", "Left"].filter((side) => {
        return parseFloat(style[`border${side}Width`]) >= 1 && style[`border${side}Style`] !== "none";
      });
      return sides.length >= 3 && (parseFloat(style.borderTopLeftRadius) || 0) >= 8;
    }).map((el) => el.className || el.tagName);
    const range = document.querySelector("#instrument input[type=range]");
    let slider = { ok: true };
    if (range) {
      const appearance = getComputedStyle(range).appearance;
      const thumb = parseFloat(getComputedStyle(range, "::-webkit-slider-thumb").width) || 0;
      const pct = range.style.getPropertyValue("--pct");
      const row = range.closest(".slider")?.querySelector(".slider-row");
      let stacked = true;
      if (shown(range) && row && shown(row)) {
        const track = range.getBoundingClientRect();
        const label = row.getBoundingClientRect();
        stacked = track.top >= label.bottom - 2;
        const value = row.querySelector("output");
        const name = row.querySelector("span");
        if (value && name) {
          const same = Math.abs(value.getBoundingClientRect().top - name.getBoundingClientRect().top) < 8;
          stacked = stacked && same;
        }
      }
      slider = {
        ok: (appearance === "none" || appearance === "auto") && thumb >= 16 && /%$/.test(pct) && stacked,
        appearance,
        thumb,
        pct,
        stacked,
      };
      if (appearance !== "none") slider.ok = false;
    }
    return { primaries, nested, slider };
  });
  if (design.primaries.length > 1) {
    note(`${label}: more than one primary button (${design.primaries.join(" | ")})`);
  }
  if (design.nested.length) {
    note(`${label}: nested bordered card inside the instrument (${design.nested.slice(0, 4).join(", ")})`);
  }
  if (!design.slider.ok) note(`${label}: slider is not the shared styled control (${JSON.stringify(design.slider)})`);
  return design;
}

async function layoutPass(page, viewport) {
  await page.setViewport({ width: viewport.width, height: viewport.height, deviceScaleFactor: 1 });
  const seen = watch(page);
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  const home = await page.evaluate(() => {
    const cards = [...document.querySelectorAll("[data-concept-card]")];
    const boxes = cards.map((card) => card.getBoundingClientRect());
    const philosophy = document.querySelector("[data-philosophy]")?.getBoundingClientRect();
    const last = boxes[boxes.length - 1];
    const vh = window.innerHeight;
    return {
      count: cards.length,
      allInFold: boxes.length > 0 && boxes.every((box) => box.top >= -1 && box.bottom <= vh + 1 && box.height > 40),
      philosophyAfter: Boolean(philosophy && last && philosophy.top >= last.bottom - 2),
      thumbs: [...document.querySelectorAll(".concept-thumb")].map((el) => {
        const box = el.getBoundingClientRect();
        return box.height > 0 ? box.width / box.height : 0;
      }),
      cardSpread: (() => {
        const heights = boxes.map((box) => box.height);
        return heights.length ? Math.max(...heights) - Math.min(...heights) : 0;
      })(),
    };
  });
  if (home.count < 5 || !home.allInFold) note(`${viewport.name} home: concept cards are not above the fold`);
  if (!home.philosophyAfter) note(`${viewport.name} home: philosophy section is not below the cards`);
  // Outcome: equal editorial cards with a real 16:9 thumbnail.
  if (home.thumbs.some((ratio) => Math.abs(ratio - 16 / 9) > 0.06)) {
    note(`${viewport.name} home: a thumbnail is not 16:9 (${home.thumbs.map((ratio) => ratio.toFixed(3)).join(", ")})`);
  }
  if (home.cardSpread > 8) note(`${viewport.name} home: concept cards are not equal height (spread ${Math.round(home.cardSpread)}px)`);
  for (const error of seen.errors) note(`${viewport.name} home: ${error}`);
  seen.stop();

  for (const item of pages.filter((entry) => entry.concept)) {
    const seenPage = watch(page);
    await page.goto(`http://127.0.0.1:${port}${item.path}`, { waitUntil: "networkidle0" });
    await page.evaluate(() => document.fonts.ready);
    const hook = await assertInstrument(page, `${viewport.name} ${item.name} hook`);
    const vh = viewport.height;
    if (hook.frameTop < -1 || hook.frameBottom > vh + 1 || hook.frameHeight < 80) {
      note(`${viewport.name} ${item.name}: canvas is not fully above the fold`);
    }
    if (hook.primaryBottom > vh + 1) {
      note(`${viewport.name} ${item.name}: primary control is not in the first viewport with the canvas`);
    }
    if (hook.plainTop < hook.frameBottom - 2 || hook.plainTop - hook.frameBottom > 20) {
      note(`${viewport.name} ${item.name}: plain-language line is not directly under the canvas`);
    }
    if (hook.primaryTop - hook.plainBottom > 24) {
      note(`${viewport.name} ${item.name}: primary control is detached from the plain-language line`);
    }
    const novice = await page.evaluate(() => {
      const shown = (el) => el && el.getClientRects().length > 0;
      const px = (el) => (el ? parseFloat(getComputedStyle(el).fontSize) : 0);
      const hint = document.querySelector("[data-hint]");
      const control = document.querySelector("[data-primary] input, [data-primary] .btn");
      const card = document.querySelector("#instrument");
      const hintBox = hint?.getBoundingClientRect();
      const controlBox = control?.getBoundingClientRect();
      const cardBox = card?.getBoundingClientRect();
      const overlaps = Boolean(
        hintBox &&
          controlBox &&
          hintBox.left < controlBox.right &&
          hintBox.right > controlBox.left &&
          hintBox.top < controlBox.bottom &&
          hintBox.bottom > controlBox.top,
      );
      const outside = Boolean(
        hintBox &&
          cardBox &&
          (hintBox.left < cardBox.left - 1 || hintBox.right > cardBox.right + 1 || hintBox.top < cardBox.top - 1),
      );
      return {
        readouts: [...document.querySelectorAll(".readout-item")].filter(shown).length,
        ranges: [...document.querySelectorAll("#instrument input[type=range]")].filter(shown).length,
        body: px(document.body),
        tab: px(document.querySelector(".stage-tab")),
        hint: px(hint),
        readout: px(document.querySelector(".readout-item span")),
        kicker: px(document.querySelector(".kicker")),
        tiny: [...document.querySelectorAll("body *")].filter((el) => {
          if (el.closest("[hidden]")) return false;
          if (![...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim())) return false;
          const size = parseFloat(getComputedStyle(el).fontSize);
          if (!(size < 12.5)) return false;
          const box = el.getBoundingClientRect();
          return box.width >= 8 && box.height >= 8;
        }).map((el) => `${parseFloat(getComputedStyle(el).fontSize).toFixed(1)}px ${(el.className || el.tagName).toString().slice(0, 32)}`),
        strayMono: [...document.querySelectorAll("#instrument *")].filter((el) => {
          if (el.closest("[hidden], output, .readout-item, .matrix-view")) return false;
          const family = getComputedStyle(el).fontFamily || "";
          if (!/jetbrains|monospace/i.test(family)) return false;
          if (![...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim())) return false;
          return el.getClientRects().length > 0;
        }).map((el) => (el.textContent || "").trim().slice(0, 32)),
        overlaps,
        outside,
      };
    });
    if (novice.readouts > 2) note(`${viewport.name} ${item.name}: stage 1 shows ${novice.readouts} readouts`);
    if (novice.ranges > 1) note(`${viewport.name} ${item.name}: stage 1 shows ${novice.ranges} sliders`);
    if (novice.body < 16 || novice.tab < 13 || novice.hint < 13 || novice.readout < 13 || novice.kicker < 13) {
      note(`${viewport.name} ${item.name}: text is under the floor (${JSON.stringify({ body: novice.body, tab: novice.tab, hint: novice.hint, readout: novice.readout, kicker: novice.kicker })})`);
    }
    if (novice.tiny.length) note(`${viewport.name} ${item.name}: text under 13px (${novice.tiny.slice(0, 4).join(" | ")})`);
    // Outcome: monospace is reserved for tabular numeric readouts.
    if (novice.strayMono.length) note(`${viewport.name} ${item.name}: monospace used outside a numeric readout (${novice.strayMono.slice(0, 3).join(" | ")})`);
    if (novice.overlaps || novice.outside) {
      note(`${viewport.name} ${item.name}: hint chip overlaps a control or the panel edge`);
    }
    await designPass(page, `${viewport.name} ${item.name} hook`);
    const veil = await page.evaluate(() => {
      const frame = document.querySelector("#instrument > .canvas-frame, #instrument > .stack");
      if (!frame) return { ok: false };
      const after = getComputedStyle(frame, "::after");
      const fade = (after.backgroundImage || "").includes("gradient");
      const height = parseFloat(after.height) || 0;
      const bg = getComputedStyle(frame).backgroundColor;
      return { ok: fade && height >= 8 && bg !== "rgba(0, 0, 0, 0)" };
    });
    // Outcome: scrolling copy is not sliced on the sticky picture. v2 mechanism: the paper fade.
    if (!veil.ok) note(`${viewport.name} ${item.name}: sticky picture has no paper fade`);
    for (const stage of ["bridge", "formal", "predict", "transfer"]) {
      await page.click(`[data-stage-tab="${stage}"]`);
      await assertInstrument(page, `${viewport.name} ${item.name} ${stage}`);
      const design = await designPass(page, `${viewport.name} ${item.name} ${stage}`);
      // Outcome: on Predict the rust button is the guess, not Next stage.
      if (stage === "predict" && (design.primaries.length !== 1 || design.primaries[0] !== "Check")) {
        note(`${viewport.name} ${item.name}: predict rust button should be Check (${design.primaries.join(" | ") || "none"})`);
      }
    }
    const equation = await page.evaluate(() => {
      document.querySelector('[data-stage-tab="bridge"]')?.click();
      const live = document.querySelector(".eq-slot .eq.is-live");
      const instrument = document.querySelector("#instrument");
      if (!live || !instrument) return { ok: false, reason: "missing" };
      const er = live.getBoundingClientRect();
      const ir = instrument.getBoundingClientRect();
      const inside = er.height > 8 && er.top >= ir.top - 1 && er.bottom <= ir.bottom + 1;
      return { ok: inside, height: er.height, bottom: er.bottom, cardBottom: ir.bottom };
    });
    if (!equation.ok) note(`${viewport.name} ${item.name}: equation is missing or clipped (${JSON.stringify(equation)})`);
    const gloss = await page.evaluate(() => {
      const chip = document.querySelector(".eq.is-live .gloss-chip");
      const term = chip?.closest("button.term");
      if (!chip || !term || chip.getClientRects().length === 0) return { ok: false, reason: "missing" };
      const size = parseFloat(getComputedStyle(chip).fontSize);
      const chipBox = chip.getBoundingClientRect();
      const termBox = term.getBoundingClientRect();
      const onSymbol = chipBox.top >= termBox.top - 1 && chipBox.left >= termBox.left - 2 && chipBox.right <= termBox.right + 2;
      chip.click();
      return {
        ok: size >= 13 && onSymbol && document.documentElement.dataset.hotTerm === term.dataset.term,
        size,
        onSymbol,
        hot: document.documentElement.dataset.hotTerm || "",
        term: term.dataset.term,
      };
    });
    if (!gloss.ok) note(`${viewport.name} ${item.name}: equation gloss is not on its symbol or not tappable (${JSON.stringify(gloss)})`);
    await page.evaluate((stage) => document.querySelector(`[data-stage-tab="${stage}"]`).click(), "intuition");
    await stageStaysWithPicture(page, `${viewport.name} ${item.name} intuition`);
    await page.evaluate((stage) => document.querySelector(`[data-stage-tab="${stage}"]`).click(), "predict");
    await stageStaysWithPicture(page, `${viewport.name} ${item.name} predict`);
    const stepped = await page.evaluate(() => {
      const forms = [...document.querySelectorAll("[data-predict]")];
      const visible = () => forms.filter((form) => !form.hidden).map((form) => form.dataset.predictId);
      const before = visible();
      document.querySelector("[data-predict-next]")?.click();
      const after = visible();
      return { before, after };
    });
    if (stepped.before.length !== 1 || stepped.after.length !== 1 || stepped.before[0] === stepped.after[0]) {
      note(`${viewport.name} ${item.name}: predictions are not one at a time (${JSON.stringify(stepped)})`);
    }
    const scenario = await page.evaluate(() => {
      const first = document.documentElement.dataset.scenario || "";
      document.querySelector("[data-predict-prev]")?.click();
      const back = document.documentElement.dataset.scenario || "";
      return { first, back };
    });
    if (!scenario.first || !scenario.back || scenario.first === scenario.back) {
      note(`${viewport.name} ${item.name}: prediction did not set the canvas for the active question (${JSON.stringify(scenario)})`);
    }
    const pulsed = await page.evaluate(() => {
      const form = [...document.querySelectorAll("[data-predict]")].find((candidate) => !candidate.hidden);
      const choice = form?.querySelector(`input[value="${form.dataset.answer}"]`);
      choice?.click();
      form?.requestSubmit();
      return Boolean(document.querySelector(".canvas-frame.is-revealing"));
    });
    if (!pulsed) note(`${viewport.name} ${item.name}: locking a guess did not reveal on the widget`);
    const afterGuess = await page.evaluate(() => {
      const probe = document.createElement("button");
      probe.className = "btn btn-primary";
      probe.style.cssText = "position:absolute;left:-9999px;top:0";
      document.body.appendChild(probe);
      const accent = getComputedStyle(probe).backgroundColor;
      probe.remove();
      const shown = (el) => el && !el.closest("[hidden]") && el.getClientRects().length > 0;
      return [...document.querySelectorAll("button, a")].filter((el) => shown(el) && getComputedStyle(el).backgroundColor === accent).map((el) => el.textContent.trim());
    });
    // Outcome: after the guess locks, Show me is the single rust action.
    if (afterGuess.length !== 1 || afterGuess[0] !== "Show me") {
      note(`${viewport.name} ${item.name}: after the guess, rust should be Show me (${afterGuess.join(" | ") || "none"})`);
    }
    for (const error of seenPage.errors) note(`${viewport.name} ${item.name}: ${error}`);
    seenPage.stop();
  }
}

async function informationPass(page) {
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  const seen = watch(page);
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.clear());
  await page.goto(`http://127.0.0.1:${port}/concepts/bayes/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  const way = await page.evaluate(() => {
    const top = document.querySelector("header.topbar")?.innerText || "";
    const crumb = (document.querySelector("[data-breadcrumb]")?.innerText || "").toLowerCase();
    const switcher = document.querySelector("details[data-concept-switcher]");
    const marker = getComputedStyle(switcher?.querySelector("summary"), "::after");
    const roles = [...document.querySelectorAll(".stage-role")].map((el) => el.textContent.trim());
    const count = document.querySelector("[data-stage-count]")?.textContent.trim() || "";
    return {
      harness: /\bHarness\b/.test(top),
      crumb,
      links: switcher ? switcher.querySelectorAll("a").length : 0,
      roles,
      marker: (parseFloat(marker.width) || 0) > 0 && (parseFloat(marker.height) || 0) > 0,
      count,
      home: document.querySelector("a.brand")?.getAttribute("aria-label") || "",
    };
  });
  if (way.harness) note("bayes: Harness is in the learner header");
  if (!way.crumb.includes("ninti") || !way.crumb.includes("probability") || !way.crumb.includes("1 of 5")) {
    note(`bayes: breadcrumb is wrong (${way.crumb})`);
  }
  if (way.home !== "Ninti, home") note(`bayes: home link is unnamed (${way.home})`);
  if (!way.marker) note("bayes: concept switcher has no disclosure marker");
  if (way.count !== "Step 1 of 6") note(`bayes: step count is ${way.count}`);
  if (way.links < 5) note("bayes: concept switcher is missing");
  if (way.roles.join(",") !== "Notice,Explore,Name,Connect,Predict,Apply") {
    note(`bayes: stage roles are ${way.roles.join(",")}`);
  }
  await page.click('[data-stage-tab="bridge"]');
  const key = await page.evaluate(() => {
    const el = document.querySelector("[data-symbol-key]");
    const box = el?.getBoundingClientRect();
    return {
      hidden: Boolean(el?.hidden),
      shown: Boolean(box && box.height > 8 && box.width > 8),
      text: el?.textContent || "",
    };
  });
  if (key.hidden || !key.shown || !key.text.includes("H is") || !key.text.includes("D is") || !key.text.includes("P(H|D)") || !key.text.includes("P(D)")) {
    note(`bayes: symbol line is not visible with H, D, P(H|D), and P(D) (${JSON.stringify(key)})`);
  }
  const visited = await page.$$eval(".stage-tab.is-visited", (els) => els.length);
  if (visited < 2) note(`bayes: visited stages are not marked (${visited})`);
  await page.click('[data-stage-tab="formal"]');
  await page.click('[data-stage-tab="hook"]');
  const back = await page.$eval('section[data-stage="hook"]', (el) => !el.hidden);
  if (!back) note("bayes: an earlier step did not open");
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle0" });
  const resume = await page.$eval('[data-concept-slug="bayes"]', (el) => ({
    hidden: el.querySelector("[data-card-progress]").hidden,
    text: el.querySelector("[data-card-progress]").textContent.trim(),
    href: el.getAttribute("href") || "",
  }));
  if (resume.hidden || resume.text !== "Resume · Connect" || !resume.href.includes("#formal")) {
    note(`home: bayes progress is ${JSON.stringify(resume)}`);
  }
  await page.click('[data-concept-slug="bayes"]');
  const resumePlaced = await waitForStep(page, "formal");
  const resumed = await page.evaluate(() => {
    const canvas = document.querySelector("#instrument > .canvas-frame, #instrument > .stack");
    const take = document.querySelector('section[data-stage="formal"] .takeaway');
    const cr = canvas.getBoundingClientRect();
    const tr = take.getBoundingClientRect();
    return {
      hash: location.hash,
      stage: document.documentElement.dataset.stage,
      canvasTop: cr.top,
      canvasBottom: cr.bottom,
      takeTop: tr.top,
      takeBottom: tr.bottom,
      vh: window.innerHeight,
    };
  });
  const picture = resumed.canvasTop < resumed.vh && resumed.canvasBottom > 40;
  const idea = resumed.takeTop >= resumed.canvasBottom - 12 && resumed.takeBottom <= resumed.vh + 2;
  if (!resumePlaced || resumed.hash !== "#formal" || resumed.stage !== "formal" || !picture || !idea) {
    note(`home: Resume did not open Connect with the picture (${JSON.stringify(resumed)})`);
  }
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle0" });
  await page.goto(`http://127.0.0.1:${port}/concepts/bayes/#transfer`, { waitUntil: "networkidle0" });
  const endingPlaced = await waitForStep(page, "transfer");
  const closure = await page.evaluate(() => {
    const block = document.querySelector("[data-closure]");
    const next = block?.querySelector("[data-next-concept]");
    const canvas = document.querySelector("#instrument > .canvas-frame, #instrument > .stack");
    const take = document.querySelector('section[data-stage="transfer"] .takeaway');
    return {
      shown: Boolean(block) && !block.closest("[hidden]"),
      next: next?.getAttribute("href") || "",
      nextText: next?.textContent.trim() || "",
      all: [...(block?.querySelectorAll("a") || [])].some((anchor) => anchor.textContent.includes("All explainers")),
      related: block?.querySelectorAll("[data-related] a").length || 0,
      replay: block?.querySelector("[data-replay]")?.textContent.trim() || "",
      synthesis: block?.querySelector("[data-synthesis]")?.textContent.trim() || "",
      finished: block?.querySelector("[data-done]")?.textContent.trim() || "",
      noLog: !document.querySelector("[data-trail]"),
      canvasTop: canvas?.getBoundingClientRect().top ?? null,
      canvasBottom: canvas?.getBoundingClientRect().bottom ?? null,
      takeTop: take?.getBoundingClientRect().top ?? null,
      takeBottom: take?.getBoundingClientRect().bottom ?? null,
      vh: window.innerHeight,
    };
  });
  if (!closure.shown || !closure.next.includes("central-limit") || !closure.nextText.startsWith("Next:")) {
    note(`bayes: stage 6 next link failed (${JSON.stringify(closure)})`);
  }
  if (!closure.all || closure.related < 2 || closure.replay !== "Replay from the start" || !closure.synthesis || !closure.noLog || closure.finished !== "You finished this explainer.") {
    note(`bayes: stage 6 closure is incomplete (${JSON.stringify(closure)})`);
  }
  const endingPicture = closure.canvasTop != null && closure.canvasTop < closure.vh && closure.canvasBottom > 40;
  const endingIdea = closure.takeTop != null && closure.takeTop >= closure.canvasBottom - 12 && closure.takeBottom <= closure.vh + 2;
  if (!endingPlaced || !endingPicture || !endingIdea) {
    note(`bayes: stage 6 deep link hid the picture (${JSON.stringify(closure)})`);
  }
  await page.goto(`http://127.0.0.1:${port}/concepts/fourier/#transfer`, { waitUntil: "networkidle0" });
  const last = await page.evaluate(() => {
    const block = document.querySelector("[data-closure]");
    const next = block?.querySelector("[data-next-concept]");
    const library = [...(block?.querySelectorAll("a") || [])].find((anchor) => anchor.textContent.includes("All explainers"));
    return {
      nextText: next?.textContent.trim() || "",
      nextHref: next?.getAttribute("href") || "",
      primary: library?.classList.contains("btn-primary") || false,
      loopPrimary: next?.classList.contains("btn-primary") || false,
    };
  });
  if (!last.nextText.startsWith("Start again:") || !last.nextHref.includes("bayes") || !last.primary || last.loopPrimary) {
    note(`fourier: the last concept does not return to the library (${JSON.stringify(last)})`);
  }
  await page.evaluate(() => document.querySelector("[data-replay]").click());
  const replayed = await page.$eval('section[data-stage="hook"]', (el) => !el.hidden);
  if (!replayed) note("bayes: replay did not return to stage 1");
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle0" });
  const done = await page.$eval('[data-concept-slug="bayes"] [data-card-progress]', (el) => el.textContent.trim());
  if (done !== "Completed ✓") note(`home: bayes card should read Completed ✓ (${done})`);
  for (const error of seen.errors) note(`ia: ${error}`);
  seen.stop();
}

async function stageStaysWithPicture(page, label) {
  await settleScroll(page);
  const view = await page.evaluate(() => {
    const panel = document.querySelector("section[data-stage]:not([hidden])");
    const canvas = document.querySelector("#instrument > .canvas-frame, #instrument > .stack");
    const take = panel?.querySelector(".takeaway");
    const sentence = [...(panel?.children || [])].find(
      (el) => el.tagName === "P" && !el.classList.contains("takeaway") && !el.classList.contains("finding"),
    );
    const actions = panel?.querySelector("[data-predict]:not([hidden]) .row-actions");
    const focus = actions || sentence || take;
    const box = (el) => (el ? el.getBoundingClientRect() : null);
    const cr = box(canvas);
    const tr = box(take);
    const fr = box(focus);
    return {
      canvasTop: cr ? Math.round(cr.top) : null,
      canvasBottom: cr ? Math.round(cr.bottom) : null,
      takeTop: tr ? Math.round(tr.top) : null,
      takeBottom: tr ? Math.round(tr.bottom) : null,
      focusBottom: fr ? Math.round(fr.bottom) : null,
      vh: window.innerHeight,
    };
  });
  const picture = view.canvasTop != null && view.canvasTop < view.vh && view.canvasBottom > 40;
  const idea = view.takeTop != null && view.takeTop >= (view.canvasBottom ?? 0) - 12 && view.takeBottom <= view.vh + 2;
  const tail = view.focusBottom != null && view.focusBottom <= view.vh + 2;
  if (!picture || !idea || !tail) {
    note(`${label}: stage idea is not on screen with the picture (${JSON.stringify(view)})`);
  }
}

function waitForStep(page, stage) {
  return page.waitForFunction((id) => {
    const canvas = document.querySelector("#instrument > .canvas-frame, #instrument > .stack");
    const panel = document.querySelector(`section[data-stage="${id}"]`);
    const take = panel?.querySelector(".takeaway");
    if (!canvas || !take || panel.hidden || location.hash !== `#${id}`) return false;
    const cr = canvas.getBoundingClientRect();
    const tr = take.getBoundingClientRect();
    const picture = cr.top < window.innerHeight && cr.bottom > 40;
    const idea = tr.top >= cr.bottom - 12 && tr.bottom <= window.innerHeight + 2;
    return picture && idea;
  }, { timeout: 3000 }, stage).then(() => true).catch(() => false);
}

function settleScroll(page) {
  return page.evaluate(() => new Promise((resolve) => {
    let last = window.scrollY;
    let stable = 0;
    const tick = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 0.5) stable += 1;
      else stable = 0;
      last = y;
      if (stable >= 6) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }));
}

async function mobilePass(page) {
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const concepts = pages.filter((entry) => entry.concept);

  const homeWatch = watch(page);
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  const home = await page.evaluate(() => {
    const columns = getComputedStyle(document.querySelector(".concept-grid")).gridTemplateColumns
      .split(" ")
      .filter(Boolean);
    const cards = [...document.querySelectorAll("[data-concept-card]")].map((card) => card.getBoundingClientRect());
    const stacked = cards.every((box, index) => {
      if (index === 0) return true;
      return box.top >= cards[index - 1].bottom - 1 && Math.abs(box.left - cards[0].left) < 2;
    });
    const targets = [...document.querySelectorAll("footer a, .philosophy summary, .brand")].map((el) => ({
      text: el.textContent.trim().slice(0, 40),
      height: el.getBoundingClientRect().height,
    }));
    return {
      columns: columns.length,
      stacked,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      targets,
    };
  });
  if (home.overflow) note("390 home: horizontal overflow");
  if (home.columns !== 1 || !home.stacked) note(`390 home: landing grid is not one column (${home.columns})`);
  for (const target of home.targets) {
    if (target.height < 44) note(`390 home: ${target.text || "footer control"} is ${Math.round(target.height)}px tall`);
  }
  await page.screenshot({ path: path.join(shotDir, "home-mobile.png"), fullPage: true });
  for (const error of homeWatch.errors) note(`390 home: ${error}`);
  homeWatch.stop();

  for (const item of concepts) {
    const seen = watch(page);
    await page.goto(`http://127.0.0.1:${port}${item.path}`, { waitUntil: "networkidle0" });
    await page.evaluate(() => document.fonts.ready);
    const hook = await page.evaluate(() => {
      const heightOf = (el) => (el ? el.getBoundingClientRect().height : 0);
      const shown = (el) => el && !el.hidden && el.getClientRects().length > 0;
      const items = [...document.querySelectorAll(".readout-item")];
      const visible = items.filter(shown);
      const borders = visible.map((el) => ({
        left: parseFloat(getComputedStyle(el).borderLeftWidth) || 0,
        right: parseFloat(getComputedStyle(el).borderRightWidth) || 0,
      }));
      const readoutOk = visible.length > 0 && borders.every((edge, index) => {
        return edge.right === 0 && (index === 0 ? edge.left === 0 : edge.left >= 1);
      }) && items.filter((el) => el.hidden).every((el) => getComputedStyle(el).display === "none" && el.getClientRects().length === 0);
      const footer = [...document.querySelectorAll("footer a")].filter(shown).map((el) => heightOf(el));
      const primaryEl = [...document.querySelectorAll(".btn-primary")].find(shown);
      const summary = heightOf(document.querySelector("[data-concept-switcher] summary"));
      const range = [...document.querySelectorAll("#instrument input[type=range]")].find(shown) || null;
      const thumb = range ? parseFloat(getComputedStyle(range, "::-webkit-slider-thumb").width) || 0 : 0;
      const touch = [...document.querySelectorAll("canvas")].map((canvas) => {
        const drag = Boolean(canvas.closest(".canvas-frame")?.classList.contains("is-drag"));
        return { id: canvas.id, drag, action: getComputedStyle(canvas).touchAction };
      });
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        readoutOk,
        visibleReadouts: visible.length,
        footer,
        primary: heightOf(primaryEl),
        summary,
        range: range ? heightOf(range) : 44,
        thumb: range ? thumb : 28,
        touch,
        kicker: parseFloat(getComputedStyle(document.querySelector(".kicker")).fontSize) || 0,
        tiny: [...document.querySelectorAll("body *")].filter((el) => {
          if (el.closest("[hidden]")) return false;
          if (![...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim())) return false;
          const size = parseFloat(getComputedStyle(el).fontSize);
          if (!(size < 12.5)) return false;
          const box = el.getBoundingClientRect();
          return box.width >= 8 && box.height >= 8;
        }).map((el) => `${parseFloat(getComputedStyle(el).fontSize).toFixed(1)}px ${(el.className || el.tagName).toString().slice(0, 32)}`),
      };
    });
    if (hook.overflow) note(`390 ${item.name}: horizontal overflow`);
    if (hook.kicker < 13 || hook.tiny.length) note(`390 ${item.name}: text under 13px (${hook.kicker}px kicker${hook.tiny.length ? `; ${hook.tiny.slice(0, 3).join(" | ")}` : ""})`);
    if (!hook.readoutOk) note(`390 ${item.name}: readout has an empty cell or a trailing divider`);
    if (hook.primary < 44) note(`390 ${item.name}: primary button is ${Math.round(hook.primary)}px tall`);
    if (hook.summary < 44) note(`390 ${item.name}: concept switcher is ${Math.round(hook.summary)}px tall`);
    if (hook.range < 44) note(`390 ${item.name}: range input is ${Math.round(hook.range)}px tall`);
    if (hook.thumb < 28) note(`390 ${item.name}: slider thumb is ${Math.round(hook.thumb)}px`);
    if (hook.footer.some((height) => height < 44)) note(`390 ${item.name}: a footer link is under 44px`);
    for (const canvas of hook.touch) {
      const expect = canvas.drag ? "none" : "pan-y";
      if (canvas.action !== expect) {
        note(`390 ${item.name}: canvas ${canvas.id || "figure"} touch-action is ${canvas.action}, expected ${expect}`);
      }
    }
    const links = await page.evaluate(() => {
      const host = document.querySelector("[data-concept-switcher]");
      host.open = true;
      return [...host.querySelectorAll("a")].map((el) => el.getBoundingClientRect().height);
    });
    if (links.length < 5 || links.some((height) => height < 44)) {
      note(`390 ${item.name}: concept switcher links are under 44px`);
    }
    await page.evaluate(() => {
      document.querySelector("[data-concept-switcher]").open = false;
    });

    if (item.name === "bayes") {
      await page.evaluate(() => document.querySelector('[data-stage-tab="formal"]').click());
      await settleScroll(page);
      await page.evaluate(() => {
        const input = document.getElementById("fpr");
        const top = input.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, Math.max(0, top - window.innerHeight + 140));
      });
      await settleScroll(page);
      const stuck = await page.evaluate(() => {
        const frame = document.querySelector("#instrument > .canvas-frame, #instrument > .stack");
        const input = document.getElementById("fpr");
        const fr = frame.getBoundingClientRect();
        const ir = input.getBoundingClientRect();
        return {
          canvasTop: fr.top,
          canvasBottom: fr.bottom,
          sliderTop: ir.top,
          sliderBottom: ir.bottom,
          vh: window.innerHeight,
        };
      });
      const canvasHeld = stuck.canvasTop >= -2 && stuck.canvasTop < 24 && stuck.canvasBottom > 80;
      const sliderHeld = stuck.sliderTop < stuck.vh && stuck.sliderBottom > 0 && stuck.sliderTop >= stuck.canvasBottom - 8;
      if (!canvasHeld || !sliderHeld) {
        note(`390 bayes: canvas left the viewport while a lower slider was in view (${JSON.stringify(stuck)})`);
      }
      await page.evaluate(() => document.querySelector('[data-stage-tab="bridge"]').click());
      await settleScroll(page);
      const placed = await page.evaluate(() => {
        const key = document.querySelector("[data-symbol-key]");
        const slot = document.querySelector("[data-eq-slot]");
        const instrument = document.querySelector("#instrument");
        const kr = key.getBoundingClientRect();
        const sr = slot.getBoundingClientRect();
        const switcher = document.querySelector("[data-concept-switcher]");
        const frame = document.querySelector("#instrument > .canvas-frame, #instrument > .stack");
        return {
          inside: instrument.contains(key) && !key.hidden,
          gap: Math.round(kr.top - sr.bottom),
          below: kr.top >= sr.top,
          switcherZ: parseInt(getComputedStyle(switcher).zIndex, 10) || 0,
          frameZ: parseInt(getComputedStyle(frame).zIndex, 10) || 0,
        };
      });
      if (!placed.inside || !placed.below || placed.gap < -2 || placed.gap > 80) {
        note(`390 bayes: symbol line is not directly under the equation (${JSON.stringify(placed)})`);
      }
      if (!(placed.switcherZ > placed.frameZ)) note("390 bayes: concept switcher can sit under the sticky canvas");
      await page.evaluate(() => {
        document.body.style.paddingBottom = "1400px";
        const frame = document.querySelector("#instrument");
        window.scrollTo(0, frame.getBoundingClientRect().top + window.scrollY + 320);
      });
      await settleScroll(page);
      const below = await page.evaluate(() => document.querySelector("#instrument").getBoundingClientRect().top);
      if (below >= -20) note(`390 bayes: could not scroll the picture off (${Math.round(below)})`);
      await page.evaluate(() => document.querySelector("[data-stage-next]").click());
      await settleScroll(page);
      const returned = await page.evaluate(() => {
        const frame = document.querySelector("#instrument > .canvas-frame, #instrument > .stack");
        return frame.getBoundingClientRect().top;
      });
      if (returned < -2 || returned >= 48) note(`390 bayes: stage change left the picture off screen (${Math.round(returned)})`);
      await page.evaluate(() => {
        const frame = document.querySelector("#instrument");
        window.scrollTo(0, frame.getBoundingClientRect().top + window.scrollY + 320);
      });
      await settleScroll(page);
      await page.evaluate(() => document.querySelector('[data-stage-tab="hook"]').click());
      await settleScroll(page);
      const trailed = await page.evaluate(() => ({
        hook: !document.querySelector('section[data-stage="hook"]').hidden,
        top: document.querySelector("#instrument > .canvas-frame, #instrument > .stack").getBoundingClientRect().top,
      }));
      if (!trailed.hook || trailed.top < -2 || trailed.top >= 48) {
        note(`390 bayes: an earlier step did not bring the picture back (${JSON.stringify(trailed)})`);
      }
      await page.evaluate(() => {
        const frame = document.querySelector("#instrument");
        window.scrollTo(0, frame.getBoundingClientRect().top + window.scrollY + 320);
      });
      await settleScroll(page);
      await page.evaluate(() => document.querySelector("[data-replay]").click());
      await settleScroll(page);
      const replayed = await page.evaluate(() => {
        const result = {
          hook: !document.querySelector('section[data-stage="hook"]').hidden,
          top: document.querySelector("#instrument > .canvas-frame, #instrument > .stack").getBoundingClientRect().top,
        };
        document.body.style.paddingBottom = "";
        return result;
      });
      if (!replayed.hook || replayed.top < -2 || replayed.top >= 48) {
        note(`390 bayes: replay did not return to the picture (${JSON.stringify(replayed)})`);
      }
    }

    if (item.name === "fourier") {
      await page.evaluate(() => document.querySelector('[data-stage-tab="intuition"]').click());
      const picker = await page.evaluate(() => {
        const host = document.querySelector(".harm-picker");
        const columns = getComputedStyle(host).gridTemplateColumns.split(" ").filter(Boolean);
        const buttons = [...host.querySelectorAll("button")].map((el) => el.getBoundingClientRect().height);
        return { columns: columns.length, count: buttons.length, short: buttons.some((height) => height < 44) };
      });
      if (picker.columns !== 6 || picker.count !== 12 || picker.short) {
        note(`390 fourier: harmonic picker is not 2 rows of 6 at 44px (${JSON.stringify(picker)})`);
      }
    }

    // Outcome: a vertical swipe on a slider is not captured as a value change.
    const sliderTouch = await page.evaluate(() => {
      const shown = (el) => el && !el.closest("[hidden]") && el.getClientRects().length > 0;
      return [...document.querySelectorAll("input[type=range]")].filter(shown).map((el) => ({
        id: el.id,
        touch: getComputedStyle(el).touchAction,
      }));
    });
    if (sliderTouch.some((entry) => entry.touch !== "pan-y")) {
      note(`390 ${item.name}: a slider touch-action is not pan-y (${JSON.stringify(sliderTouch)})`);
    }

    await page.evaluate(() => document.querySelector('[data-stage-tab="predict"]').click());
    await settleScroll(page);
    const predictFit = await page.evaluate(() => {
      const check = document.querySelector("[data-predict]:not([hidden]) .row-actions");
      const labels = [...document.querySelectorAll("[data-predict]:not([hidden]) .choices label")];
      const box = check?.getBoundingClientRect();
      const canvas = document.querySelector("#instrument > .canvas-frame, #instrument > .stack");
      const plain = document.querySelector("[data-plain]");
      const after = canvas ? getComputedStyle(canvas, "::after") : null;
      const fade = after ? parseFloat(after.height) || 0 : 0;
      const fadeBottom = after ? parseFloat(after.bottom) : 0;
      return {
        checkBottom: box ? Math.round(box.bottom) : null,
        vh: window.innerHeight,
        shortChoice: labels.some((el) => el.getBoundingClientRect().height < 44),
        canvasBottom: canvas ? Math.round(canvas.getBoundingClientRect().bottom) : null,
        plainTop: plain ? Math.round(plain.getBoundingClientRect().top) : null,
        fade: Math.round(fade),
        fadeBottom: Math.round(fadeBottom),
      };
    });
    if (predictFit.checkBottom == null || predictFit.checkBottom > predictFit.vh - 4) {
      note(`390 ${item.name}: Check is clipped (${JSON.stringify(predictFit)})`);
    }
    if (predictFit.shortChoice) note(`390 ${item.name}: a prediction choice is under 44px`);
    // Outcome: the sentence under the picture starts below the sticky box. The fade stays inside that box.
    const takeTop = await page.evaluate(() => {
      const take = document.querySelector("section[data-stage]:not([hidden]) .takeaway");
      return take ? Math.round(take.getBoundingClientRect().top) : null;
    });
    if (takeTop != null && predictFit.canvasBottom != null && takeTop < predictFit.canvasBottom - 4) {
      note(`390 ${item.name}: the takeaway slid under the picture (${takeTop} < ${predictFit.canvasBottom})`);
    }
    // A hanging fade covers the sentence that is still sitting under the picture.
    // Once that sentence has scrolled under the sticky box, the fade inside the box dissolves it.
    if (predictFit.fadeBottom < 0) {
      note(`390 ${item.name}: the paper fade hangs over the next line (${JSON.stringify(predictFit)})`);
    }
    const veilEnd = (predictFit.canvasBottom ?? 0) + Math.max(0, -predictFit.fadeBottom);
    if (
      predictFit.plainTop != null &&
      predictFit.canvasBottom != null &&
      predictFit.plainTop >= predictFit.canvasBottom - 2 &&
      predictFit.plainTop < veilEnd - 1
    ) {
      note(`390 ${item.name}: the plain sentence sits inside the paper fade (${JSON.stringify({ ...predictFit, takeTop })})`);
    }

    if (item.name === "derivative") {
      await page.evaluate(() => document.querySelector('[data-stage-tab="intuition"]').click());
      await settleScroll(page);
      const panels = await page.evaluate(() => {
        return [...document.querySelectorAll("#instrument canvas")].filter((el) => !el.closest("[hidden]")).map((el) => ({
          id: el.id,
          h: Math.round(el.getBoundingClientRect().height),
        }));
      });
      if (panels.length < 3 || panels.some((panel) => panel.h < 80)) {
        note(`390 derivative: a stacked panel is too short to read (${JSON.stringify(panels)})`);
      }
    }

    await page.evaluate(() => document.querySelector('[data-stage-tab="transfer"]').click());
    await settleScroll(page);
    const closureFit = await page.evaluate(() => {
      const next = document.querySelector("[data-closure] .closure-primary .btn");
      const replay = document.querySelector("[data-replay]");
      const height = (el) => (el && !el.closest("[hidden]") ? el.getBoundingClientRect().height : 44);
      return {
        next: Math.round(height(next)),
        replay: Math.round(height(replay)),
        display: next ? getComputedStyle(next).display : "",
      };
    });
    if (closureFit.next < 44 || closureFit.replay < 44) {
      note(`390 ${item.name}: a closure control is under 44px (${JSON.stringify(closureFit)})`);
    }

    await page.screenshot({ path: path.join(shotDir, `${item.name}-mobile.png`) });
    for (const error of seen.errors) note(`390 ${item.name}: ${error}`);
    seen.stop();
  }
}

try {
  await waitForServer();
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
  for (const item of pages) await exercise(page, item);

  await mobilePass(page);
  for (const viewport of checklist.layoutViewports) await layoutPass(page, viewport);
  await informationPass(page);

  await page.setViewport({ width: 1100, height: 760, deviceScaleFactor: 2 });
  const crisp = watch(page);
  await page.goto(`http://127.0.0.1:${port}/concepts/bayes/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  const ratio = await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    const box = canvas.getBoundingClientRect();
    return canvas.width / box.width;
  });
  if (ratio < 1.7) note(`canvas backing store ignores devicePixelRatio (${ratio.toFixed(2)})`);
  for (const error of crisp.errors) note(`dpr: ${error}`);
  crisp.stop();

  await browser.close();
} catch (error) {
  note(error.stack || error.message);
} finally {
  server.kill("SIGTERM");
}

if (failures.length) {
  console.error(`\nSmoke failed with ${failures.length} problem(s).`);
  process.exit(1);
}
console.log("Smoke passed.");
