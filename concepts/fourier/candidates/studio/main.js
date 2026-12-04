import { clear, drawLabel, grabHandle, layout as frame } from "../../../../assets/js/draw.js";
import {
  FOURIER_HARMONICS,
  fourierValue,
  presetCoefficients,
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

const N = FOURIER_HARMONICS;

const state = {
  coeffs: presetCoefficients("sine"),
  count: 1,
  time: 0.8,
  preset: "sine",
  selected: 1,
  playing: false,
};

const prompts = {
  hook: "Scrub around the cycle.",
  intuition: "Add circles, or drag a bar.",
  bridge: "Tap a word. The matching part lights up.",
  formal: "Square, triangle, and saw are three lists of sizes.",
  predict: "The picture is the case this question asks about.",
  transfer: "Build a hum plus a fifth.",
};

const layout = { bars: [], zeroY: 0, ampScale: 1, spectrumTop: 0 };
const canvas = document.getElementById("wave");
let view;
let stopPlay = null;
let syncing = false;
let dragging = false;

function valueAt(theta) {
  return fourierValue(state.coeffs, theta, state.count);
}

function draw(ctx, { w, h }) {
  clear(ctx, w, h);
  const hot = hotTerm();
  const box = frame(w, h, { margin: 16 });
  const pad = box.left;
  const spectrumTop = h * 0.58;
  const epiW = Math.min(w * 0.42, 300);
  const waveX = pad + epiW + 8;
  const waveW = Math.max(40, w - waveX - pad);
  const oy = spectrumTop * 0.46;

  let radiusSum = 0;
  let peak = 0.6;
  for (let n = 1; n <= state.count; n++) radiusSum += Math.abs(state.coeffs[n - 1]);
  for (let i = 0; i <= 160; i++) peak = Math.max(peak, Math.abs(valueAt((i / 160) * Math.PI * 2)));
  const scale = Math.min(epiW * 0.4, spectrumTop * 0.34) / Math.max(radiusSum, peak, 0.5);
  const ox = pad + epiW * 0.5;

  ctx.strokeStyle = ink.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(waveX, oy);
  ctx.lineTo(waveX + waveW, oy);
  ctx.stroke();

  const dimWave = hot && hot !== "wave" && hot !== "time" && hot !== "sum" && hot !== "wiggle";
  ctx.save();
  ctx.globalAlpha = dimWave ? 0.28 : 1;
  ctx.strokeStyle = ink.ink;
  ctx.lineWidth = hot === "wave" ? 3.2 : 2.1;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  const steps = 280;
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * Math.PI * 2;
    const x = waveX + (i / steps) * waveW;
    const y = oy - valueAt(th) * scale;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  let x = ox;
  let y = oy;
  for (let n = 1; n <= state.count; n++) {
    const amp = state.coeffs[n - 1];
    const mag = Math.abs(amp);
    const phase = amp < 0 ? Math.PI : 0;
    const ang = n * state.time + phase;
    const nx = x + mag * scale * Math.cos(ang);
    const ny = y - mag * scale * Math.sin(ang);
    const selected = n === state.selected;
    const emphasize = !hot || hot === "wave" || hot === "time" || hot === "sum" || hot === "wiggle" || (hot === "harmonic" && selected) || hot === "amplitude";
    ctx.save();
    ctx.globalAlpha = emphasize ? 1 : 0.18;
    ctx.strokeStyle = selected ? ink.teal : ink.soft;
    ctx.lineWidth = selected ? 2 : 1.15;
    if (mag * scale > 1.4) {
      ctx.beginPath();
      ctx.arc(x, y, mag * scale, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(nx, ny);
    ctx.stroke();
    ctx.restore();
    x = nx;
    y = ny;
  }

  const playX = waveX + (state.time / (Math.PI * 2)) * waveW;
  const playY = oy - valueAt(state.time) * scale;
  ctx.save();
  ctx.globalAlpha = hot && hot !== "time" && hot !== "wave" ? 0.3 : 1;
  ctx.strokeStyle = ink.accent;
  ctx.lineWidth = hot === "time" ? 2.4 : 1.25;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(playX, playY);
  ctx.stroke();
  ctx.fillStyle = ink.accent;
  ctx.beginPath();
  ctx.arc(playX, playY, hot === "time" ? 6 : 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const cols = w < 480 ? 6 : N;
  const rows = Math.ceil(N / cols);
  const gap = 8;
  const barW = (w - pad * 2 - gap * (cols - 1)) / cols;
  layout.bars = [];
  layout.spectrumTop = spectrumTop;

  for (let row = 0; row < rows; row++) {
    const rowTop = spectrumTop + ((h - spectrumTop) * row) / rows;
    const rowH = (h - spectrumTop) / rows;
    const zeroY = rows === 1
      ? spectrumTop + (h - spectrumTop - 28) * 0.58
      : rowTop + (rowH - 18) * 0.62;
    const ampScale = rows === 1
      ? (zeroY - spectrumTop - 16) / 1.6
      : Math.max(10, zeroY - rowTop - 8) / 1.6;
    if (row === 0) {
      layout.zeroY = zeroY;
      layout.ampScale = ampScale;
    }
    ctx.strokeStyle = ink.line;
    ctx.beginPath();
    ctx.moveTo(pad, zeroY);
    ctx.lineTo(w - pad, zeroY);
    ctx.stroke();

    for (let col = 0; col < cols; col++) {
      const n = row * cols + col + 1;
      if (n > N) break;
      const coeff = state.coeffs[n - 1];
      const bx = pad + col * (barW + gap);
      const included = n <= state.count;
      const bh = coeff * ampScale;
      const by = bh >= 0 ? zeroY - bh : zeroY;
      const selected = n === state.selected;
      const hotBar = !hot || hot === "amplitude" || (hot === "harmonic" && selected);
      ctx.save();
      ctx.globalAlpha = !included ? 0.25 : hotBar ? 1 : 0.22;
      ctx.fillStyle = coeff < 0 ? ink.accent : ink.teal;
      const height = Math.max(coeff === 0 ? 0 : 1.5, Math.abs(bh));
      ctx.fillRect(bx, coeff === 0 ? zeroY - 1 : by, Math.max(2, barW), coeff === 0 ? 2 : height);
      if (selected) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = ink.ink;
        ctx.lineWidth = 1.6;
        const markTop = coeff === 0 ? zeroY - 5 : Math.min(by, zeroY);
        const markH = coeff === 0 ? 10 : Math.max(8, Math.abs(bh));
        ctx.strokeRect(bx - 1.5, markTop, Math.max(2, barW) + 3, markH);
      }
      ctx.restore();
      const labelY = rows === 1 ? h - 14 : rowTop + rowH - 8;
      drawLabel(ctx, String(n), bx + barW / 2, labelY, {
        size: 13,
        color: selected ? ink.ink : ink.soft,
        weight: selected ? 700 : 500,
      });
      const gripY = coeff === 0 ? zeroY : coeff > 0 ? by : by + height;
      if (selected) grabHandle(ctx, bx + barW / 2, gripY, { color: ink.ink });
      else grabHandle(ctx, bx + barW / 2, gripY, { quiet: true, color: ink.teal });
      layout.bars.push({ n, x: bx, y: rowTop, w: barW + gap, h: rowH, zeroY, ampScale });
    }
  }
  paintReveal(ctx, w, h);
}

function render() {
  const stage = currentStage();
  const height = valueAt(state.time);
  document.getElementById("prompt").textContent = prompts[stage] || prompts.hook;
  document.getElementById("wave-now").textContent = fmt(height, 2);
  document.getElementById("circle-now").textContent = String(state.count);
  document.getElementById("amp-now").textContent = fmt(state.coeffs[state.selected - 1], 2);
  document.querySelectorAll("[data-harmonic]").forEach((btn) => {
    btn.setAttribute("aria-pressed", Number(btn.dataset.harmonic) === state.selected ? "true" : "false");
  });
  document.getElementById("coeff-label").textContent = `Size of circle ${state.selected}`;
  document.getElementById("callout").textContent = state.count === 1
    ? `One circle. The wave height is ${fmt(height, 2)}.`
    : `${state.count} circles. The wave height is ${fmt(height, 2)}.`;
  markSuccess(stage === "hook" && Math.abs(state.time - 0.8) > 0.35);
  canvas.setAttribute(
    "aria-label",
    `${state.count} circles. Height now ${fmt(height, 2)}. Circle ${state.selected} has size ${fmt(state.coeffs[state.selected - 1], 2)}.`,
  );
  view?.redraw();
}

function pointerPos(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

start(() => {
  view = setupCanvas(canvas, draw);
  onHotTerm(() => view.redraw());

  const time = bindRange(document.getElementById("time"), {
    format: (v) => `${fmt((v / (Math.PI * 2)) * 100, 0)}%`,
    onInput: (v) => {
      state.time = v;
      render();
    },
  });

  const count = bindRange(document.getElementById("count"), {
    format: (v) => String(v),
    onInput: (v) => {
      state.count = v;
      render();
    },
  });

  const coeff = bindRange(document.getElementById("coeff"), {
    format: (v) => fmt(v, 2),
    onInput: (v) => {
      if (syncing) return;
      state.coeffs[state.selected - 1] = v;
      state.preset = "custom";
      document.querySelectorAll("[data-preset]").forEach((btn) => btn.setAttribute("aria-pressed", "false"));
      if (state.selected > state.count) count.set(state.selected);
      else render();
    },
  });

  function selectHarmonic(n) {
    state.selected = Math.min(N, Math.max(1, n));
    syncing = true;
    coeff.set(state.coeffs[state.selected - 1]);
    syncing = false;
    render();
  }

  function applyPreset(name, countOverride) {
    state.preset = name;
    state.coeffs = presetCoefficients(name);
    const countValue = countOverride ?? (name === "sine" ? 1 : name === "fifth" ? 5 : N);
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.preset === name ? "true" : "false");
    });
    state.selected = 1;
    count.set(countValue);
    syncing = true;
    coeff.set(state.coeffs[0]);
    syncing = false;
    announce(`${name} wave`);
    render();
  }

  function setPlaying(on) {
    const playBtn = document.getElementById("play");
    if (on && prefersReducedMotion()) {
      announce("Reduced motion is on. Scrub time with the slider. Playback stays paused.");
      return;
    }
    state.playing = on;
    playBtn.setAttribute("aria-pressed", on ? "true" : "false");
    playBtn.textContent = on ? "Pause" : "Play";
    stopPlay?.();
    stopPlay = null;
    if (!on) return;
    stopPlay = frameLoop((dt) => {
      time.set((state.time + dt * 0.9) % (Math.PI * 2));
    });
  }

  document.getElementById("play").addEventListener("click", () => setPlaying(!state.playing));
  document.getElementById("time").addEventListener("pointerdown", () => setPlaying(false));
  document.querySelectorAll("[data-harmonic]").forEach((btn) => {
    btn.addEventListener("click", () => selectHarmonic(Number(btn.dataset.harmonic)));
  });
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
  });

  function editBar(bar, y) {
    const value = Math.min(1.6, Math.max(-1.6, (bar.zeroY - y) / (bar.ampScale || 1)));
    const rounded = Number(value.toFixed(2));
    state.selected = bar.n;
    state.coeffs[bar.n - 1] = rounded;
    state.preset = "custom";
    document.querySelectorAll("[data-preset]").forEach((btn) => btn.setAttribute("aria-pressed", "false"));
    syncing = true;
    coeff.set(rounded);
    syncing = false;
    if (bar.n > state.count) count.set(bar.n);
    else render();
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (!stageReached("intuition")) return;
    const pos = pointerPos(event);
    const bar = layout.bars.find((item) => pos.x >= item.x && pos.x <= item.x + item.w && pos.y >= item.y && pos.y <= item.y + item.h);
    if (!bar) return;
    dragging = true;
    canvas.setPointerCapture(event.pointerId);
    editBar(bar, pos.y);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const pos = pointerPos(event);
    const bar = layout.bars.find((item) => item.n === state.selected);
    if (bar) editBar(bar, pos.y);
  });
  canvas.addEventListener("pointerup", () => {
    dragging = false;
  });
  canvas.addEventListener("pointercancel", () => {
    dragging = false;
  });

  onScenario("even", {
    setup: () => applyPreset("square", 8),
    reveal: () => {
      applyPreset("square", 12);
      selectHarmonic(2);
    },
  });
  onScenario("third", {
    setup: () => applyPreset("sine", 1),
    reveal: () => applyPreset("square", 3),
  });
  onScenario("smooth", {
    setup: () => applyPreset("square", 6),
    reveal: () => applyPreset("triangle", 6),
  });

  window.addEventListener("ninti:stage", render);

  render();
});
