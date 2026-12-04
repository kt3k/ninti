/**
 * Format-agnostic browser gates.
 * Every public HTML page, at 1280×720, 1024×600, and 390×844:
 * zero console errors, no horizontal overflow, contrast and type-size floors.
 * On the phone, touch targets are at least 44px.
 * Studio layout assertions are retired and are not in this file.
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { htmlPages } from "./pages.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = 4179;
const checklist = JSON.parse(fs.readFileSync(path.join(root, "harness/checklist.json"), "utf8"));
const pages = htmlPages(root);

const chrome = [
  "/usr/bin/google-chrome-stable",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].find((candidate) => fs.existsSync(candidate));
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
    server.stdout.on("data", (chunk) => {
      if (String(chunk).includes("http://")) {
        clearTimeout(timer);
        resolve();
      }
    });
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

const failures = [];
function note(message) {
  failures.push(message);
  console.error(message);
}

async function load(page, item) {
  const errors = [];
  const onPage = (error) => errors.push(`pageerror: ${error.message}`);
  const onConsole = (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  };
  const onRequest = (req) => {
    const url = req.url();
    if (url.startsWith("data:")) return;
    errors.push(`request failed ${url} ${req.failure()?.errorText || ""}`);
  };
  page.on("pageerror", onPage);
  page.on("console", onConsole);
  page.on("requestfailed", onRequest);
  const response = await page.goto(`http://127.0.0.1:${port}${item.url}`, { waitUntil: "networkidle0" });
  if (!response || response.status() !== 200) note(`${item.name}: HTTP ${response?.status()}`);
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
  );
  if (overflow) note(`${item.name}: horizontal overflow at ${page.viewport()?.width}×${page.viewport()?.height}`);
  const floors = await page.evaluate(readFloors, {
    minFontPx: checklist.minFontPx,
    minContrast: checklist.minContrast,
    minContrastLarge: checklist.minContrastLarge,
    largeFontPx: checklist.largeFontPx,
  });
  for (const problem of floors.slice(0, 8)) note(`${item.name}: ${problem}`);
  if (page.viewport()?.width === 390) {
    const targets = await page.evaluate(readTargets, checklist.minTouchPx);
    for (const problem of targets.slice(0, 12)) note(`${item.name}: ${problem}`);
  }
  for (const error of errors) note(`${item.name}: ${error}`);
  page.off("pageerror", onPage);
  page.off("console", onConsole);
  page.off("requestfailed", onRequest);
}

function readFloors({ minFontPx, minContrast, minContrastLarge, largeFontPx }) {
  const problems = [];
  function parseColor(value) {
    if (!value) return null;
    const match = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/);
    if (!match) return null;
    return {
      r: Number(match[1]),
      g: Number(match[2]),
      b: Number(match[3]),
      a: match[4] === undefined ? 1 : Number(match[4]),
    };
  }
  function channel(c) {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  }
  function lum(color) {
    return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
  }
  function over(fg, bg) {
    const a = fg.a;
    return {
      r: fg.r * a + bg.r * (1 - a),
      g: fg.g * a + bg.g * (1 - a),
      b: fg.b * a + bg.b * (1 - a),
      a: 1,
    };
  }
  function backdrop(el) {
    const layers = [];
    let node = el;
    while (node) {
      const bg = parseColor(getComputedStyle(node).backgroundColor);
      if (bg && bg.a > 0) layers.push(bg);
      if (bg && bg.a >= 0.98) break;
      node = node.parentElement;
    }
    if (!layers.length) return { r: 255, g: 255, b: 255, a: 1 };
    let acc = { ...layers[layers.length - 1], a: 1 };
    for (let i = layers.length - 2; i >= 0; i -= 1) acc = over(layers[i], acc);
    return acc;
  }
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const el = node.parentElement;
    const text = node.textContent.replace(/\s+/g, " ").trim();
    node = walker.nextNode();
    if (!el || !text || el.closest("script, style, noscript")) continue;
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || style.display === "none") continue;
    if (Number(style.opacity) === 0) continue;
    const size = Number.parseFloat(style.fontSize);
    if (!Number.isFinite(size) || size < 1) continue;
    const key = `${size}|${style.color}|${text.slice(0, 24)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (size < minFontPx - 0.2) {
      problems.push(`text is ${size.toFixed(1)}px ("${text.slice(0, 40)}")`);
      continue;
    }
    const fg = parseColor(style.color);
    if (!fg || fg.a < 0.2) continue;
    const bg = backdrop(el);
    const painted = fg.a >= 0.98 ? fg : over(fg, bg);
    const l1 = lum(painted);
    const l2 = lum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const weight = Number.parseInt(style.fontWeight, 10) || 400;
    const large = size >= largeFontPx || (weight >= 700 && size >= 18.5);
    const need = large ? minContrastLarge : minContrast;
    if (ratio + 0.05 < need) {
      problems.push(`contrast ${ratio.toFixed(2)} < ${need} on "${text.slice(0, 40)}"`);
    }
  }
  return problems;
}

function readTargets(minTouchPx) {
  const problems = [];
  const hidden = [...document.querySelectorAll("[hidden]")];
  hidden.forEach((el) => {
    el.hidden = false;
  });
  const details = [...document.querySelectorAll("details")];
  const wasOpen = details.map((el) => el.open);
  details.forEach((el) => {
    el.open = true;
  });
  const controls = new Set();
  document.querySelectorAll("button, summary, input, select, textarea, a, [role='tab']").forEach((el) => {
    controls.add(el);
  });
  document.querySelectorAll("label").forEach((label) => {
    if (label.querySelector('input[type="radio"], input[type="checkbox"]')) controls.add(label);
  });
  const seen = new Set();
  for (const el of controls) {
    if (el.matches('input[type="radio"], input[type="checkbox"]')) continue;
    if (el.closest("[aria-hidden='true']")) continue;
    const tag = el.tagName;
    const inProse = el.closest("p, h1, h2, h3, h4, li, .eq, .prose");
    const inChrome = el.closest("header, footer, nav");
    const promoted = el.matches(".btn, .back, .brand, [role='tab']");
    if (inProse && !inChrome && !promoted && (tag === "A" || tag === "BUTTON")) continue;
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1 || rect.bottom <= 0) continue;
    const label = (el.innerText || el.getAttribute("aria-label") || tag).replace(/\s+/g, " ").trim().slice(0, 40);
    const key = `${label}|${Math.round(rect.width)}|${Math.round(rect.height)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (rect.width < minTouchPx - 0.5 || rect.height < minTouchPx - 0.5) {
      problems.push(`touch target ${Math.round(rect.width)}×${Math.round(rect.height)} "${label}"`);
    }
  }
  hidden.forEach((el) => {
    el.hidden = true;
  });
  details.forEach((el, index) => {
    el.open = wasOpen[index];
  });
  return problems;
}

try {
  await waitForServer();
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
  });
  const page = await browser.newPage();
  for (const viewport of checklist.viewports) {
    await page.setViewport({
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: 1,
      isMobile: viewport.name === "phone",
      hasTouch: viewport.name === "phone",
    });
    for (const item of pages) {
      await load(page, item);
    }
  }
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
console.log(`Smoke passed (${pages.length} pages, ${checklist.viewports.length} viewports).`);
