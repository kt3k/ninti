import { clear, haloText } from "../../assets/js/draw.js";
import { TRAILS, mapLogWindow, riemann } from "../../assets/js/math.js";
import {
  announce,
  bindRange,
  currentStage,
  fmt,
  hotTerm,
  ink,
  markSuccess,
  paintReveal,
  onHotTerm,
  onScenario,
  setupCanvas,
  stageReached,
  start,
} from "../../assets/js/ninti.js";

const state = {
  trail: "sine",
  a: 1,
  t: 8,
  mode: "slope",
  rects: 8,
};

const prompts = {
  hook: "Slide the window until the zoom looks straight.",
  intuition: "Scrub the trail. Steepness collects on the lower graph.",
  bridge: "Tap the window, the slope, or the change.",
  formal: "Switch to Area. The shade and the height change match.",
  predict: "Guess, then press Show me.",
  transfer: "Set up the bell. Area is the change, not the height.",
};

function trail() {
  return TRAILS[state.trail];
}

function hFromT(t, a = state.a) {
  const [lo, hi] = trail().domain;
  const span = hi - lo;
  const raw = mapLogWindow(t / 100, span * 0.012, span * 0.42);
  return Math.min(raw, Math.max(span * 0.012, hi - a));
}

function windowH() {
  return hFromT(state.t, state.a);
}

function samples(fn, lo, hi, n = 180) {
  const ys = [];
  for (let i = 0; i <= n; i++) ys.push(fn(lo + ((hi - lo) * i) / n));
  return ys;
}

function rangeOf(ys, padRatio = 0.18) {
  let min = Math.min(...ys, 0);
  let max = Math.max(...ys, 0);
  if (Math.abs(max - min) < 1e-6) {
    min -= 1;
    max += 1;
  }
  const pad = (max - min) * padRatio;
  return [min - pad, max + pad];
}

function plotter(lo, hi, yMin, yMax, w, h, pad) {
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  return {
    x: (v) => pad.l + ((v - lo) / (hi - lo)) * iw,
    y: (v) => pad.t + ((yMax - v) / (yMax - yMin)) * ih,
    lo,
    hi,
    yMin,
    yMax,
  };
}

function strokeFn(ctx, map, fn, color, width) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  const n = 200;
  for (let i = 0; i <= n; i++) {
    const x = map.lo + ((map.hi - map.lo) * i) / n;
    const p = map.x(x);
    const q = map.y(fn(x));
    if (i === 0) ctx.moveTo(p, q);
    else ctx.lineTo(p, q);
  }
  ctx.stroke();
  ctx.restore();
}

function axes(ctx, map, w, h) {
  ctx.save();
  ctx.strokeStyle = "#ddd4c4";
  ctx.lineWidth = 1;
  const y0 = map.y(0);
  ctx.beginPath();
  ctx.moveTo(12, y0);
  ctx.lineTo(w - 12, y0);
  ctx.stroke();
  ctx.restore();
  void h;
}

const graph = document.getElementById("graph");
const zoom = document.getElementById("zoom");
const lower = document.getElementById("lower");
let views;

function drawGraph(ctx, { w, h }) {
  clear(ctx, w, h, "#f6f1e6");
  const tr = trail();
  const hot = hotTerm();
  const hWin = windowH();
  const [d0, d1] = tr.domain;
  const ys = samples(tr.f, d0, d1);
  const [yMin, yMax] = rangeOf(ys, 0.22);
  const map = plotter(d0, d1, yMin, yMax, w, h, { l: 16, r: 16, t: 16, b: 16 });
  axes(ctx, map, w, h);
  const dim = hot && hot !== "slope" && hot !== "change" && hot !== "window";
  ctx.save();
  ctx.globalAlpha = dim ? 0.3 : 1;
  strokeFn(ctx, map, tr.f, ink.ink, 2.2);
  ctx.restore();

  const x0 = state.a;
  const x1 = state.a + hWin;
  const yStart = tr.f(x0);
  const yEnd = tr.f(x1);
  ctx.save();
  ctx.globalAlpha = !hot || hot === "window" || hot === "slope" || hot === "change" ? 1 : 0.25;
  ctx.strokeStyle = hot === "window" ? ink.gold : ink.accent;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = hot === "slope" || hot === "window" ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(map.x(x0), map.y(yStart));
  ctx.lineTo(map.x(Math.min(d1, x1)), map.y(yEnd));
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(map.x(x0), map.y(yStart), 4.5, 0, Math.PI * 2);
  ctx.fill();
  if (x1 <= d1 + 1e-6) {
    ctx.beginPath();
    ctx.arc(map.x(x1), map.y(yEnd), 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (stageReached("intuition") && state.mode === "slope") {
    const slope = tr.fp(x0);
    const span = (d1 - d0) * 0.18;
    ctx.save();
    ctx.strokeStyle = ink.teal;
    ctx.globalAlpha = hot === "slope" ? 1 : 0.7;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(map.x(x0 - span), map.y(yStart - slope * span));
    ctx.lineTo(map.x(x0 + span), map.y(yStart + slope * span));
    ctx.stroke();
    ctx.restore();
  }

  if (state.mode === "area") {
    const left = d0;
    const yLeft = tr.f(left);
    const yRight = tr.f(state.a);
    ctx.save();
    ctx.strokeStyle = hot === "change" ? ink.accent : ink.teal;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(map.x(left), map.y(yLeft));
    ctx.lineTo(map.x(state.a), map.y(yLeft));
    ctx.lineTo(map.x(state.a), map.y(yRight));
    ctx.stroke();
    ctx.restore();
    haloText(ctx, `Δ = ${fmt(yRight - yLeft, 2)}`, map.x(state.a), map.y(Math.max(yLeft, yRight)) - 12, {
      size: 12,
      color: ink.accentDeep,
      align: "right",
    });
  }

  haloText(ctx, tr.name, 18, 18, { align: "left", size: 12, color: ink.soft });
  paintReveal(ctx, w, h);
}

function drawZoom(ctx, { w, h }) {
  clear(ctx, w, h, "#f3ecdf");
  const tr = trail();
  const hot = hotTerm();
  const hWin = Math.max(windowH(), 1e-4);
  const x0 = state.a;
  const x1 = state.a + hWin;
  const pad = hWin * 0.12;
  const lo = x0 - pad;
  const hi = x1 + pad;
  const ys = samples(tr.f, lo, hi, 80);
  ys.push(tr.f(x0), tr.f(x1));
  const [yMin, yMax] = rangeOf(ys, 0.25);
  const map = plotter(lo, hi, yMin, yMax, w, h, { l: 12, r: 12, t: 22, b: 12 });
  axes(ctx, map, w, h);
  ctx.save();
  ctx.globalAlpha = hot && hot !== "window" && hot !== "slope" ? 0.35 : 1;
  strokeFn(ctx, map, tr.f, ink.ink, 2.2);
  ctx.strokeStyle = ink.accent;
  ctx.lineWidth = hot === "slope" ? 2.8 : 1.8;
  ctx.beginPath();
  ctx.moveTo(map.x(x0), map.y(tr.f(x0)));
  ctx.lineTo(map.x(x1), map.y(tr.f(x1)));
  ctx.stroke();
  ctx.restore();
  haloText(ctx, "Zoomed window", 12, 12, { align: "left", size: 12, color: ink.soft });
  paintReveal(ctx, w, h);
}

function drawLower(ctx, { w, h }) {
  clear(ctx, w, h, "#f6f1e6");
  const tr = trail();
  const hot = hotTerm();
  const [d0, d1] = tr.domain;
  const ys = samples(tr.fp, d0, d1);
  const [yMin, yMax] = rangeOf(ys, 0.25);
  const map = plotter(d0, d1, yMin, yMax, w, h, { l: 16, r: 16, t: 20, b: 12 });
  axes(ctx, map, w, h);
  const label = state.mode === "area" ? "Steepness, with signed area" : "Steepness along the trail";
  haloText(ctx, label, 16, 12, { align: "left", size: 12, color: ink.soft });

  if (state.mode === "area") {
    const { rects } = riemann(tr.fp, d0, state.a, state.rects);
    ctx.save();
    ctx.globalAlpha = !hot || hot === "area" ? 0.85 : 0.3;
    for (const rect of rects) {
      const x = map.x(rect.x);
      const x2 = map.x(rect.x + rect.width);
      const y = map.y(rect.h);
      const yAxis = map.y(0);
      ctx.fillStyle = rect.h >= 0 ? "rgba(14, 109, 114, 0.55)" : "rgba(184, 67, 31, 0.5)";
      ctx.fillRect(x, Math.min(y, yAxis), Math.max(1, x2 - x - 1), Math.abs(yAxis - y));
    }
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = !hot || hot === "slope" || hot === "area" ? 1 : 0.3;
  strokeFn(ctx, map, tr.fp, ink.teal, 2);
  ctx.restore();

  const marker = state.mode === "area" ? state.a : state.a;
  ctx.fillStyle = ink.ink;
  ctx.beginPath();
  ctx.arc(map.x(marker), map.y(tr.fp(marker)), 4, 0, Math.PI * 2);
  ctx.fill();
  paintReveal(ctx, w, h);
}

function render() {
  const tr = trail();
  const hWin = windowH();
  const secant = (tr.f(state.a + hWin) - tr.f(state.a)) / hWin;
  const deriv = tr.fp(state.a);
  const [left] = tr.domain;
  const exact = tr.f(state.a) - tr.f(left);
  const approx = riemann(tr.fp, left, state.a, state.rects).sum;
  document.getElementById("val-h").textContent = fmt(hWin, 3);
  document.getElementById("val-sec").textContent = fmt(secant, 3);
  document.getElementById("val-der").textContent = fmt(deriv, 3);
  document.getElementById("val-rie").textContent = fmt(approx, 3);
  document.getElementById("val-net").textContent = fmt(exact, 3);
  document.getElementById("place-label").textContent = state.mode === "area" ? "Right edge of the shade" : "Place on the trail";
  const showArea = state.mode === "area" && stageReached("formal");
  document.getElementById("window-control").hidden = showArea;
  document.getElementById("rect-control").hidden = !showArea;
  const hOut = document.querySelector('output[for="hwin"]');
  if (hOut) hOut.textContent = fmt(windowH(), 2);
  const stage = currentStage();
  document.getElementById("prompt").textContent = prompts[stage] || prompts.hook;
  const straight = state.t >= 70 && state.mode !== "area";
  document.getElementById("callout").textContent = state.mode === "area"
    ? `The shaded area is about ${fmt(approx, 2)}, and the height change is ${fmt(exact, 2)}.`
    : straight
      ? "Up close, the trail is a straight line."
      : "The window still covers a bend in the trail.";
  markSuccess(stage === "hook" && straight);
  graph.setAttribute(
    "aria-label",
    `${tr.name}. Elevation ${tr.fLabel}. At ${fmt(state.a, 2)}, height ${fmt(tr.f(state.a), 2)}, steepness ${fmt(deriv, 2)}.`,
  );
  zoom.setAttribute("aria-label", `Zoomed window of width ${fmt(hWin, 3)}. Line slope ${fmt(secant, 3)}.`);
  lower.setAttribute(
    "aria-label",
    state.mode === "area"
      ? `Shaded area about ${fmt(approx, 3)} compared with exact change ${fmt(exact, 3)}.`
      : `Steepness graph. Current steepness ${fmt(deriv, 3)}.`,
  );
  views?.graph.redraw();
  views?.zoom.redraw();
  views?.lower.redraw();
}

start(() => {
  views = {
    graph: setupCanvas(graph, drawGraph),
    zoom: setupCanvas(zoom, drawZoom),
    lower: setupCanvas(lower, drawLower),
  };
  onHotTerm(() => {
    views.graph.redraw();
    views.zoom.redraw();
    views.lower.redraw();
  });

  const place = bindRange(document.getElementById("place"), {
    format: (v) => fmt(v, 2),
    onInput: (v) => {
      state.a = v;
      render();
    },
  });
  const windowSlider = bindRange(document.getElementById("hwin"), {
    format: (v) => fmt(hFromT(v), 2),
    onInput: (v) => {
      state.t = v;
      render();
    },
  });
  const rects = bindRange(document.getElementById("rects"), {
    format: (v) => String(v),
    onInput: (v) => {
      state.rects = v;
      render();
    },
  });

  function setTrail(id, a) {
    state.trail = id;
    const tr = TRAILS[id];
    place.input.min = String(tr.domain[0]);
    place.input.max = String(tr.domain[1]);
    const next = a === undefined ? Math.min(tr.domain[1], Math.max(tr.domain[0], state.a)) : a;
    document.querySelectorAll("[data-trail]").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.trail === id ? "true" : "false");
    });
    place.set(next);
    announce(`${tr.name} trail`);
  }

  function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.mode === mode ? "true" : "false");
    });
    render();
  }

  document.querySelectorAll("[data-trail]").forEach((btn) => {
    btn.addEventListener("click", () => setTrail(btn.dataset.trail));
  });
  document.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.dataset.mode));
  });

  onScenario("crest", {
    setup: () => {
      setMode("slope");
      setTrail("sine", 1);
      windowSlider.set(55);
    },
    reveal: () => {
      setMode("slope");
      setTrail("sine", Math.PI / 2);
      windowSlider.set(100);
    },
  });
  onScenario("wide", {
    setup: () => {
      setMode("slope");
      setTrail("sine", 1);
      windowSlider.set(8);
    },
    reveal: () => {
      setMode("slope");
      setTrail("sine", 1);
      windowSlider.set(0);
    },
  });
  onScenario("net", {
    setup: () => {
      setMode("slope");
      setTrail("roller", 0);
    },
    reveal: () => {
      setTrail("roller", 2);
      setMode("area");
      rects.set(16);
    },
  });

  window.addEventListener("ninti:stage", (event) => {
    const early = event.detail.id === "hook" || event.detail.id === "intuition" || event.detail.id === "bridge";
    if (early && state.mode !== "slope") {
      state.mode = "slope";
      document.querySelectorAll("[data-mode]").forEach((btn) => {
        btn.setAttribute("aria-pressed", btn.dataset.mode === "slope" ? "true" : "false");
      });
    }
    render();
  });

  document.getElementById("setup-bell").addEventListener("click", () => {
    const tr = TRAILS.bump;
    setTrail("bump", tr.domain[1]);
    setMode("area");
    rects.set(24);
    announce("Bell hill, shaded from left to right. Net change should come home near zero.");
  });

  render();
});
