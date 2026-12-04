import { clear, drawLabel, fitBands, grabHandle } from "../../../../assets/js/draw.js";
import {
  distribution,
  normalPdf,
  presetWeights,
  sampleMean,
  sdOf,
} from "../../../../assets/js/math.js";
import {
  announce,
  bindRange,
  currentStage,
  fmt,
  frameLoop,
  hotTerm,
  ink,
  markSuccess,
  onHotTerm,
  onScenario,
  paintReveal,
  prefersReducedMotion,
  setupCanvas,
  stageReached,
  start,
} from "../../../../assets/js/ninti.js";

const state = {
  weights: peak(presetWeights("bimodal")),
  n: 1,
  means: [],
  current: null,
  population: "bimodal",
  compare: false,
};

const prompts = {
  hook: "A single draw copies the shape.",
  intuition: "Raise how many draws sit in each average.",
  bridge: "Tap the center, the width, or the average.",
  formal: "The curve is the claim. The bars are one experiment.",
  predict: "The picture is the case this question asks about.",
  transfer: "Lopsided errors. Compare 10 with 40.",
};

const canvas = document.getElementById("bench");
let view;
let stopAnim = null;
const cap = 2400;

function peak(weights) {
  const max = Math.max(...weights, 1e-9);
  return weights.map((w) => w / max);
}

function dist() {
  return distribution(state.weights);
}

function geometry(w, h) {
  const n = state.weights.length;
  const pad = Math.max(12, Math.min(18, Math.round(w * 0.05)));
  // Shared bands stay inside the frame the harness actually gives the canvas.
  const bands = fitBands(h, [
    { key: "pop", weight: 5 },
    { key: "samp", weight: 2.4 },
    { key: "hist", weight: 3.4 },
  ]);
  const innerW = w - pad * 2;
  return {
    n,
    pad,
    innerW,
    barW: innerW / n,
    popTop: bands.pop.top,
    popH: bands.pop.height,
    sampTop: bands.samp.top,
    sampH: bands.samp.height,
    histTop: bands.hist.top,
    histBot: bands.hist.bottom,
    popLabel: bands.pop.label + 10,
    sampLabel: bands.samp.label + 10,
    histLabel: bands.hist.label + 10,
  };
}

function xOf(value, geo) {
  return geo.pad + (value + 0.5) * geo.barW;
}

function halt() {
  stopAnim?.();
  stopAnim = null;
}

function trim() {
  if (state.means.length > cap) state.means.splice(0, state.means.length - cap);
}

function draw(ctx, { w, h }) {
  clear(ctx, w, h);
  const hot = hotTerm();
  const geo = geometry(w, h);
  const model = dist();
  const maxW = Math.max(...state.weights, 1e-6);

  drawLabel(ctx, "The crowd", geo.pad, geo.popLabel, { align: "left", size: 13, color: ink.soft });
  const base = geo.popTop + geo.popH - 8;
  const room = Math.max(8, geo.popH - 14);
  for (let i = 0; i < geo.n; i++) {
    const bh = (state.weights[i] / maxW) * room;
    const x = geo.pad + i * geo.barW;
    ctx.fillStyle = ink.teal;
    ctx.globalAlpha = !hot || hot === "mean" || hot === "spread" ? 1 : 0.35;
    ctx.fillRect(x + 2, base - bh, Math.max(2, geo.barW - 4), bh);
    grabHandle(ctx, x + geo.barW / 2, base - bh, { quiet: true, color: ink.teal });
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = ink.teal;
  ctx.lineWidth = hot === "mean" || hot === "spread" ? 2.4 : 1.3;
  const mx = xOf(model.mean, geo);
  ctx.beginPath();
  ctx.moveTo(mx, geo.popTop);
  ctx.lineTo(mx, base);
  ctx.stroke();

  drawLabel(ctx, "This sample", geo.pad, geo.sampLabel, { align: "left", size: 13, color: ink.soft });
  const mid = geo.sampTop + geo.sampH * 0.55;
  ctx.strokeStyle = ink.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(geo.pad, mid);
  ctx.lineTo(w - geo.pad, mid);
  ctx.stroke();

  if (state.current) {
    const t = state.current.t;
    const meanX = xOf(state.current.mean, geo);
    ctx.globalAlpha = !hot || hot === "average" || hot === "samplesize" ? 1 : 0.3;
    state.current.draws.forEach((value, i) => {
      const jitter = ((i % 7) - 3) * 7;
      const x = xOf(value, geo) + (meanX - xOf(value, geo)) * t;
      const y = mid + jitter * (1 - t);
      ctx.fillStyle = ink.ink;
      ctx.beginPath();
      ctx.arc(x, y, hot === "samplesize" ? 4.2 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = ink.accent;
    ctx.globalAlpha = !hot || hot === "average" ? 1 : 0.35;
    ctx.beginPath();
    ctx.moveTo(meanX, mid - 16);
    ctx.lineTo(meanX - 6, mid - 28);
    ctx.lineTo(meanX + 6, mid - 28);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  } else {
    drawLabel(ctx, "Draw a sample to see its dots collapse", w / 2, mid, { size: 13, color: ink.soft });
  }

  drawLabel(ctx, "Averages so far", geo.pad, geo.histLabel, { align: "left", size: 13, color: ink.soft });
  const min = -0.5;
  const max = geo.n - 0.5;
  const bins = 32;
  const binWidth = (max - min) / bins;
  const counts = new Array(bins).fill(0);
  for (const mean of state.means) {
    let index = Math.floor((mean - min) / binWidth);
    if (index < 0) index = 0;
    if (index >= bins) index = bins - 1;
    counts[index] += 1;
  }
  const se = model.sd / Math.sqrt(state.n);
  const showCurve = stageReached("bridge") && model.sd > 1e-6;
  const curve = [];
  let curvePeak = 0;
  if (showCurve) {
    const scale = state.means.length > 0 ? state.means.length * binWidth : 1;
    for (let i = 0; i <= 80; i++) {
      const xValue = min + ((max - min) * i) / 80;
      const y = normalPdf(xValue, model.mean, se) * scale;
      curve.push(y);
      curvePeak = Math.max(curvePeak, y);
    }
  }
  const maxCount = Math.max(1, ...counts, curvePeak);
  const histH = Math.max(20, geo.histBot - geo.histTop);
  const plotX = (value) => geo.pad + ((value - min) / (max - min)) * geo.innerW;

  ctx.globalAlpha = !hot || hot === "average" ? 1 : 0.3;
  counts.forEach((count, i) => {
    const x0 = plotX(min + i * binWidth);
    const x1 = plotX(min + (i + 1) * binWidth);
    const bh = (count / maxCount) * (histH - 8);
    ctx.fillStyle = ink.accent;
    ctx.fillRect(x0 + 1, geo.histBot - bh, Math.max(1, x1 - x0 - 2), bh);
  });
  ctx.globalAlpha = 1;

  if (showCurve) {
    ctx.save();
    ctx.globalAlpha = !hot || hot === "width" || hot === "mean" ? 1 : 0.25;
    ctx.strokeStyle = ink.ink;
    ctx.lineWidth = hot === "width" ? 3 : 2;
    ctx.beginPath();
    curve.forEach((y, i) => {
      const xValue = min + ((max - min) * i) / 80;
      const px = plotX(xValue);
      const py = geo.histBot - (y / maxCount) * (histH - 8);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();
  } else if (!state.means.length) {
    drawLabel(ctx, "Your averages will pile up here", w / 2, (geo.histTop + geo.histBot) / 2, { size: 13, color: ink.soft });
  }

  ctx.strokeStyle = ink.teal;
  ctx.lineWidth = hot === "mean" ? 2.2 : 1.2;
  ctx.beginPath();
  ctx.moveTo(plotX(model.mean), geo.histTop);
  ctx.lineTo(plotX(model.mean), geo.histBot);
  ctx.stroke();
  paintReveal(ctx, w, h);
}

function render() {
  const model = dist();
  const se = model.sd / Math.sqrt(state.n);
  const se4 = model.sd / Math.sqrt(state.n * 4);
  document.getElementById("mu-read").textContent = fmt(model.mean, 2);
  document.getElementById("sigma-read").textContent = fmt(model.sd, 2);
  document.getElementById("se-read").textContent = fmt(se, 3);
  const observed = sdOf(state.means);
  document.getElementById("obs-read").textContent = observed === null ? "need more" : fmt(observed, 3);
  const line = document.getElementById("se-line");
  line.textContent = state.compare
    ? `Width now is ${fmt(se, 3)}. At four times as many draws it would be ${fmt(se4, 3)}.`
    : `The pile’s width is ${fmt(se, 3)}.`;
  const stage = currentStage();
  document.getElementById("prompt").textContent = prompts[stage] || prompts.hook;
  const callout = document.getElementById("callout");
  if (!state.means.length) callout.textContent = state.n === 1 ? "No draws yet. One draw will copy the shape." : `No averages yet. Each one will use ${state.n} draws.`;
  else if (state.n === 1) callout.textContent = `${state.means.length} single draws. The pile still looks like the crowd.`;
  else callout.textContent = `${state.means.length} averages of ${state.n}. The pile centers near ${fmt(model.mean, 2)}.`;
  markSuccess(stage === "hook" && state.means.length >= 16);
  canvas.setAttribute("aria-label", `${callout.textContent} Center ${fmt(model.mean, 2)}. Width of the pile ${fmt(se, 3)}.`);
  view?.redraw();
}

function pushMean(mean) {
  state.means.push(mean);
  trim();
}

function animateSample(sample) {
  halt();
  state.current = { draws: sample.draws, mean: sample.mean, t: 0, committed: false };
  if (prefersReducedMotion()) {
    state.current.t = 1;
    state.current.committed = true;
    pushMean(sample.mean);
    render();
    return;
  }
  stopAnim = frameLoop((dt) => {
    if (!state.current) return;
    state.current.t = Math.min(1, state.current.t + dt / 0.65);
    if (state.current.t >= 1 && !state.current.committed) {
      state.current.committed = true;
      pushMean(state.current.mean);
      const stop = stopAnim;
      stopAnim = null;
      stop?.();
    }
    render();
  });
}

function addMany(total) {
  halt();
  const model = dist();
  const chunk = prefersReducedMotion() ? total : 8;
  let left = total;
  const step = () => {
    const k = Math.min(chunk, left);
    for (let i = 0; i < k; i++) pushMean(sampleMean(model.values, model.probs, state.n).mean);
    left -= k;
    render();
    if (left > 0) requestAnimationFrame(step);
  };
  step();
}

function clearPile() {
  halt();
  state.means = [];
  state.current = null;
  render();
}

function setPopulation(id) {
  state.population = id;
  state.weights = peak(presetWeights(id));
  document.querySelectorAll("[data-pop]").forEach((btn) => {
    btn.setAttribute("aria-pressed", btn.dataset.pop === id ? "true" : "false");
  });
  clearPile();
  announce(`${id} population`);
}

function localPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top, w: rect.width, h: rect.height };
}

function seedOpening() {
  const model = dist();
  const sample = sampleMean(model.values, model.probs, state.n);
  state.current = { draws: sample.draws, mean: sample.mean, t: 1, committed: true };
  for (let i = 0; i < 12; i++) pushMean(sampleMean(model.values, model.probs, state.n).mean);
  pushMean(sample.mean);
}

start(() => {
  view = setupCanvas(canvas, draw);
  onHotTerm(() => view.redraw());
  seedOpening();

  const nSlider = bindRange(document.getElementById("nsample"), {
    format: (v) => String(v),
    onInput: (v) => {
      if (v !== state.n) {
        state.n = v;
        state.means = [];
        state.current = null;
        halt();
      }
      render();
    },
  });

  document.querySelectorAll("[data-pop]").forEach((btn) => {
    btn.addEventListener("click", () => setPopulation(btn.dataset.pop));
  });

  document.getElementById("draw-one").addEventListener("click", () => {
    const model = dist();
    animateSample(sampleMean(model.values, model.probs, state.n));
  });
  document.getElementById("draw-many").addEventListener("click", () => addMany(40));
  document.getElementById("clear-samples").addEventListener("click", () => clearPile());

  let painting = false;
  function paint(event) {
    const pos = localPoint(event);
    const geo = geometry(pos.w, pos.h);
    if (pos.y < geo.popTop || pos.y > geo.popTop + geo.popH) return;
    const index = Math.min(geo.n - 1, Math.max(0, Math.floor((pos.x - geo.pad) / geo.barW)));
    const base = geo.popTop + geo.popH - 8;
    const top = geo.popTop + 10;
    const raw = (base - pos.y) / (base - top);
    state.weights[index] = Math.max(0, Math.min(1, raw));
    state.population = "custom";
    document.querySelectorAll("[data-pop]").forEach((btn) => btn.setAttribute("aria-pressed", "false"));
    render();
  }
  canvas.addEventListener("pointerdown", (event) => {
    const pos = localPoint(event);
    const geo = geometry(pos.w, pos.h);
    if (pos.y < geo.popTop || pos.y > geo.popTop + geo.popH) return;
    painting = true;
    canvas.setPointerCapture(event.pointerId);
    clearPile();
    paint(event);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (painting) paint(event);
  });
  canvas.addEventListener("pointerup", () => {
    painting = false;
  });
  canvas.addEventListener("pointercancel", () => {
    painting = false;
  });

  function showQuestion(pop, n, many) {
    state.compare = false;
    if (pop) setPopulation(pop);
    nSlider.set(n);
    if (many) addMany(many);
    else render();
  }

  onScenario("narrow", {
    setup: () => showQuestion("bimodal", 4, 48),
    reveal: () => showQuestion("bimodal", 32, 140),
  });
  onScenario("skew", {
    setup: () => showQuestion("skew", 30, 80),
    reveal: () => showQuestion("skew", 30, 160),
  });
  onScenario("quadruple", {
    setup: () => showQuestion(null, 10, 40),
    reveal: () => {
      showQuestion(null, 40, 80);
      state.compare = true;
      render();
    },
  });

  window.addEventListener("ninti:stage", render);

  document.getElementById("factory").addEventListener("click", () => {
    state.compare = true;
    setPopulation("skew");
    nSlider.set(10);
    announce("Lopsided factory errors. Compare the width at 10 draws with the width at 40.");
  });

  render();
});
