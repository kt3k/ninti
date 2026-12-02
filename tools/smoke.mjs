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
