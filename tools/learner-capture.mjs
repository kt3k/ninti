/**
 * Capture the text a simulated learner is allowed to see.
 * bounce: text that intersects the 1280×720 viewport, with no interaction.
 * full: all body text, including elements that start hidden (a finisher's page).
 * Prints JSON. Does not score. See harness/LEARNER.md.
 */
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import puppeteer from "puppeteer-core";
import { htmlPages } from "./pages.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = 4181;
const args = process.argv.slice(2);
const liveOnly = args.includes("--live");
const only = new Set(args.filter((arg) => arg !== "--live"));
const pages = htmlPages(root)
  .filter((item) => item.rel.startsWith("concepts/") && item.rel.endsWith("/index.html"))
  .filter((item) => only.size === 0 || [...only].some((slug) => item.rel.startsWith(`concepts/${slug}/`)))
  .filter((item) => (liveOnly ? /^concepts\/[^/]+\/index\.html$/.test(item.rel) : item.rel.includes("/candidates/") || /^concepts\/[^/]+\/index\.html$/.test(item.rel)))
  .map((item) => [
    item.rel.replace(/^concepts\//, "").replace(/\/index\.html$/, "").replaceAll("/", "-") || "live",
    item.url,
  ]);

const chrome = [
  "/usr/bin/google-chrome-stable",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].find((candidate) => fs.existsSync(candidate));
if (!chrome) {
  console.error("Chrome is not installed; learner capture cannot run.");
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
  });
}

function collect() {
  function lines(includeHidden) {
    const parts = [];
    const viewH = window.innerHeight;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const parent = node.parentElement;
      const text = node.textContent.replace(/\s+/g, " ").trim();
      const current = node;
      node = walker.nextNode();
      if (!parent || !text || parent.closest("script, style, noscript")) continue;
      if (!includeHidden) {
        if (parent.closest("[hidden]")) continue;
        const style = getComputedStyle(parent);
        if (style.display === "none" || style.visibility === "hidden") continue;
        const range = document.createRange();
        range.selectNodeContents(current);
        const rects = [...range.getClientRects()];
        const hit = rects.some((rect) => rect.bottom > 0 && rect.top < viewH && rect.width > 0 && rect.height > 0);
        if (!hit) continue;
      }
      parts.push(text);
    }
    return parts.join("\n");
  }
  function blocks(includeHidden) {
    const viewH = window.innerHeight;
    const found = [];
    const selectors = "h1, h2, h3, p, li, button, label, figcaption";
    for (const el of document.querySelectorAll(selectors)) {
      if (el.closest("script, style, noscript")) continue;
      if (!includeHidden && el.closest("[hidden]")) continue;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      if (el.querySelector("p, li, h1, h2") && el.tagName !== "BUTTON" && el.tagName !== "LABEL") continue;
      const text = (el.innerText || "").replace(/\s+/g, " ").trim();
      if (!text) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 1 && rect.height < 1 && !includeHidden) continue;
      const partEl = el.closest("[data-part]");
      found.push({
        tag: el.tagName.toLowerCase(),
        text,
        words: text.split(/\s+/).filter(Boolean).length,
        top: Math.round(rect.top),
        left: Math.round(rect.left),
        inView: rect.bottom > 0 && rect.top < viewH && rect.width > 0 && rect.height > 0,
        part: partEl ? partEl.getAttribute("data-part") || "" : "",
        op: el.getAttribute("data-op") || "",
        args: el.getAttribute("data-args") || "",
      });
    }
    found.sort((a, b) => a.top - b.top || a.left - b.left);
    return found;
  }
  return {
    medium: document.body.getAttribute("data-medium") || "interactive",
    bounce: lines(false),
    full: lines(true),
    blocks: blocks(false),
    fullBlocks: blocks(true),
  };
}

const report = {};
try {
  await waitForServer();
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  for (const [name, url] of pages) {
    const response = await page.goto(`http://127.0.0.1:${port}${url}`, { waitUntil: "networkidle0" });
    if (!response || response.status() !== 200) {
      report[name] = { error: `HTTP ${response?.status()}` };
      continue;
    }
    await page.evaluate(() => document.fonts.ready);
    const seen = await page.evaluate(collect);
    const explored = await page.evaluate(async () => {
      const found = new Set();
      const extra = [];
      const take = () => {
        for (const line of document.body.innerText.split("\n")) {
          const text = line.trim();
          if (!text || found.has(text)) continue;
          found.add(text);
          extra.push(text);
        }
      };
      take();
      const baseline = new Set(extra);
      for (const button of [...document.querySelectorAll("button")]) {
        if (button.disabled) continue;
        button.click();
        await new Promise((resolve) => requestAnimationFrame(resolve));
        take();
      }
      for (const input of [...document.querySelectorAll('input[type="range"]')]) {
        for (const value of [input.min, input.max]) {
          input.value = value;
          input.dispatchEvent(new Event("input", { bubbles: true }));
          await new Promise((resolve) => requestAnimationFrame(resolve));
          take();
        }
      }
      return extra.filter((line) => !baseline.has(line)).join("\n");
    });
    report[name] = {
      medium: seen.medium,
      bounce: seen.bounce,
      full: explored ? `${seen.full}\n${explored}` : seen.full,
      blocks: seen.blocks,
      fullBlocks: seen.fullBlocks,
    };
  }
  await browser.close();
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
} catch (error) {
  console.error(error.stack || error.message);
  process.exitCode = 1;
} finally {
  server.kill("SIGTERM");
}
