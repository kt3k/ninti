/**
 * Load every public page in headless Chrome.
 * Fails on console errors, broken requests, overflow, a blank canvas,
 * or a stage / slider / prediction control that does not respond.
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
  const hookHidden = await page.$eval('[data-stage="hook"]', (el) => el.hidden);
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
    const meter = document.querySelector("[data-stage-meter]");
    const meterBox = meter.getBoundingClientRect();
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
      meterWidth: meterBox.width,
      plainTop: document.querySelector("[data-plain]")?.getBoundingClientRect().top ?? -1,
      plainBottom: document.querySelector("[data-plain]")?.getBoundingClientRect().bottom ?? -1,
    };
  });
  if (fit.overflow === "auto" || fit.overflow === "scroll") note(`${label}: instrument is a nested scroller`);
  if (fit.scrollGap > 4 && fit.overflow !== "visible") note(`${label}: instrument clips or scrolls (${fit.scrollGap}px)`);
  if (fit.height > fit.viewport - 4) note(`${label}: instrument taller than the viewport (${Math.round(fit.height)} > ${fit.viewport})`);
  if (new Set(fit.tabTops).size !== 1 || fit.tabTops.length !== 6) note(`${label}: stage tabs are not on one row`);
  if (fit.meterWidth < 8) note(`${label}: stage meter is not visible`);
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
      if (!shown(el) || el.matches("button, input, select, textarea, .seg, .harm-picker")) return false;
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
    };
  });
  if (home.count < 5 || !home.allInFold) note(`${viewport.name} home: concept cards are not above the fold`);
  if (!home.philosophyAfter) note(`${viewport.name} home: philosophy section is not below the cards`);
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
        overlaps,
        outside,
      };
    });
    if (novice.readouts > 2) note(`${viewport.name} ${item.name}: stage 1 shows ${novice.readouts} readouts`);
    if (novice.ranges > 1) note(`${viewport.name} ${item.name}: stage 1 shows ${novice.ranges} sliders`);
    if (novice.body < 16 || novice.tab < 13 || novice.hint < 13 || novice.readout < 13) {
      note(`${viewport.name} ${item.name}: text is under the floor (${JSON.stringify({ body: novice.body, tab: novice.tab, hint: novice.hint, readout: novice.readout })})`);
    }
    if (novice.overlaps || novice.outside) {
      note(`${viewport.name} ${item.name}: hint chip overlaps a control or the panel edge`);
    }
    await designPass(page, `${viewport.name} ${item.name} hook`);
    for (const stage of ["bridge", "formal", "predict", "transfer"]) {
      await page.click(`[data-stage-tab="${stage}"]`);
      await assertInstrument(page, `${viewport.name} ${item.name} ${stage}`);
      await designPass(page, `${viewport.name} ${item.name} ${stage}`);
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
      if (!chip || chip.getClientRects().length === 0) return { ok: false, reason: "missing" };
      const size = parseFloat(getComputedStyle(chip).fontSize);
      chip.click();
      return {
        ok: size >= 13 && document.documentElement.dataset.hotTerm === chip.dataset.term,
        size,
        hot: document.documentElement.dataset.hotTerm || "",
      };
    });
    if (!gloss.ok) note(`${viewport.name} ${item.name}: equation gloss is not visible or tappable (${JSON.stringify(gloss)})`);
    await page.click('[data-stage-tab="predict"]');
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
    const crumb = document.querySelector("[data-breadcrumb]")?.innerText || "";
    const switcher = document.querySelector("details[data-concept-switcher]");
    const roles = [...document.querySelectorAll(".stage-role")].map((el) => el.textContent.trim());
    return { harness: /\bHarness\b/.test(top), crumb, links: switcher ? switcher.querySelectorAll("a").length : 0, roles };
  });
  if (way.harness) note("bayes: Harness is in the learner header");
  if (!way.crumb.includes("Ninti") || !way.crumb.includes("Probability") || !way.crumb.includes("1 of 5")) {
    note(`bayes: breadcrumb is wrong (${way.crumb})`);
  }
  if (way.links < 5) note("bayes: concept switcher is missing");
  if (way.roles.join(",") !== "Notice,Explore,Name,Connect,Predict,Apply") {
    note(`bayes: stage roles are ${way.roles.join(",")}`);
  }
  await page.click('[data-stage-tab="bridge"]');
  await page.click("[data-symbol-key] summary");
  const key = await page.evaluate(() => {
    const el = document.querySelector("[data-symbol-key]");
    return { open: Boolean(el?.open), hidden: Boolean(el?.hidden), text: el?.textContent || "" };
  });
  if (key.hidden || !key.open || !key.text.includes("H is") || !key.text.includes("D is") || !key.text.includes("P(H|D)") || !key.text.includes("P(D)")) {
    note("bayes: symbol key is not reachable with H, D, P(H|D), and P(D)");
  }
  const visited = await page.$$eval(".stage-tab.is-visited", (els) => els.length);
  if (visited < 2) note(`bayes: visited stages are not marked (${visited})`);
  await page.click('[data-stage-tab="formal"]');
  const trail = await page.evaluate(() => {
    return [...document.querySelectorAll("[data-trail] a[data-trail-stage]")].map((link) => ({
      href: link.getAttribute("href") || "",
      text: link.textContent.trim(),
    }));
  });
  const imperative = /^(guess|drag|press|draw|switch|try|tap|set|slide|make|look|answer|add|choose|build|raise|scrub|use|show|click|hover|pick|turn|keep|send|put|move|watch|open|play)\b/i;
  if (trail.length < 3 || trail.some((item) => imperative.test(item.text) || !item.href.startsWith("#"))) {
    note(`bayes: So far trail is not linked insights (${JSON.stringify(trail)})`);
  } else {
    await page.click(`[data-trail-stage="${trail[0].href.slice(1)}"]`);
    const back = await page.$eval('[data-stage="hook"]', (el) => !el.hidden);
    if (!back) note("bayes: So far link did not open that stage");
  }
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle0" });
  const resume = await page.$eval('[data-concept-slug="bayes"] [data-card-progress]', (el) => ({
    hidden: el.hidden,
    text: el.textContent.trim(),
  }));
  if (resume.hidden || resume.text !== "Resume stage 4") note(`home: bayes progress is ${JSON.stringify(resume)}`);
  await page.goto(`http://127.0.0.1:${port}/concepts/bayes/#transfer`, { waitUntil: "networkidle0" });
  const closure = await page.evaluate(() => {
    const block = document.querySelector("[data-closure]");
    const next = block?.querySelector("[data-next-concept]");
    return {
      shown: Boolean(block) && !block.closest("[hidden]"),
      next: next?.getAttribute("href") || "",
      nextText: next?.textContent.trim() || "",
      all: [...(block?.querySelectorAll("a") || [])].some((anchor) => anchor.textContent.includes("All explainers")),
      related: block?.querySelectorAll("[data-related] a").length || 0,
      replay: block?.querySelector("[data-replay]")?.textContent.trim() || "",
      synthesis: block?.querySelector("[data-synthesis]")?.textContent.trim() || "",
      trailHidden: document.querySelector("[data-trail]")?.hidden ?? true,
    };
  });
  if (!closure.shown || !closure.next.includes("central-limit") || !closure.nextText.startsWith("Next:")) {
    note(`bayes: stage 6 next link failed (${JSON.stringify(closure)})`);
  }
  if (!closure.all || closure.related < 2 || closure.replay !== "Replay from Stage 1" || !closure.synthesis || !closure.trailHidden) {
    note(`bayes: stage 6 closure is incomplete (${JSON.stringify(closure)})`);
  }
  await page.click("[data-replay]");
  const replayed = await page.$eval('[data-stage="hook"]', (el) => !el.hidden);
  if (!replayed) note("bayes: replay did not return to stage 1");
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle0" });
  const done = await page.$eval('[data-concept-slug="bayes"] [data-card-progress]', (el) => el.textContent.trim());
  if (done !== "Completed ✓") note(`home: bayes card should read Completed ✓ (${done})`);
  for (const error of seen.errors) note(`ia: ${error}`);
  seen.stop();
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

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  for (const item of [pages[0], pages[2], pages[3]]) {
    const errors = [];
    const onError = (error) => errors.push(error.message);
    page.on("pageerror", onError);
    await page.goto(`http://127.0.0.1:${port}${item.path}`, { waitUntil: "networkidle0" });
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
    );
    if (overflow) note(`${item.name} mobile: horizontal overflow`);
    await page.screenshot({ path: path.join(shotDir, `${item.name}-mobile.png`) });
    page.off("pageerror", onError);
    for (const error of errors) note(`${item.name} mobile: ${error}`);
  }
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
