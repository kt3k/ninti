import { apply2, eigen2, signedAngle, signedScale } from "../../../../assets/js/math.js";
import { clear, clipLine, drawArrow, drawLabel, grabHandle, layout as frame } from "../../../../assets/js/draw.js";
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
} from "../../../../assets/js/ninti.js";

const state = {
  a: 2,
  b: 0,
  c: 0,
  d: 0.5,
  angle: (38 * Math.PI) / 180,
  length: 1.15,
};

const prompts = {
  hook: "Turn your arrow until the two arrows line up.",
  intuition: "The dashed lines are the directions that survive.",
  bridge: "Tap the stretch, the arrow, or the amount.",
  formal: "A survivor only changes length.",
  predict: "The picture is the case this question asks about.",
  transfer: "Saddle flips one way. Slide keeps one survivor.",
};

const canvas = document.getElementById("plane");
let view;
let syncing = false;
let dragging = false;
const layout = { ox: 0, oy: 0, unit: 40 };

function vector() {
  return [Math.cos(state.angle) * state.length, Math.sin(state.angle) * state.length];
}

function describe() {
  const [vx, vy] = vector();
  const [wx, wy] = apply2(state.a, state.b, state.c, state.d, vx, vy);
  const raw = Math.abs(signedAngle(vx, vy, wx, wy));
  const twist = Math.min(raw, Math.abs(Math.PI - raw));
  const scale = signedScale(vx, vy, wx, wy);
  const spec = eigen2(state.a, state.b, state.c, state.d);
  const outLen = Math.hypot(wx, wy);
  return { vx, vy, wx, wy, twist, scale, spec, outLen };
}

function draw(ctx, { w, h }) {
  clear(ctx, w, h);
  const hot = hotTerm();
  const info = describe();
  const { spec } = info;
  const box = frame(w, h, { margin: Math.max(36, Math.min(52, Math.round(Math.min(w, h) * 0.1))) });
  const samples = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  let reach = Math.max(1.4, state.length, info.outLen);
  for (const [x, y] of samples) {
    reach = Math.max(reach, Math.hypot(...apply2(state.a, state.b, state.c, state.d, x, y)));
  }
  const unit = (Math.min(box.innerW, box.innerH) * 0.42) / reach;
  const ox = box.cx;
  const oy = box.cy;
  layout.ox = ox;
  layout.oy = oy;
  layout.unit = unit;
  const to = (x, y) => [ox + x * unit, oy - y * unit];

  ctx.save();
  ctx.strokeStyle = ink.grid;
  ctx.lineWidth = 1;
  for (let k = -4; k <= 4; k++) {
    const [x0, y0] = to(k, -6);
    const [x1, y1] = to(k, 6);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    const [hx0, hy0] = to(-6, k);
    const [hx1, hy1] = to(6, k);
    ctx.beginPath();
    ctx.moveTo(hx0, hy0);
    ctx.lineTo(hx1, hy1);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = hot === "matrix" ? 0.55 : 0.2;
  ctx.strokeStyle = ink.teal;
  ctx.lineWidth = hot === "matrix" ? 1.6 : 1;
  for (let k = -3; k <= 3; k++) {
    const p = apply2(state.a, state.b, state.c, state.d, k, -6);
    const q = apply2(state.a, state.b, state.c, state.d, k, 6);
    const s0 = to(p[0], p[1]);
    const s1 = to(q[0], q[1]);
    ctx.beginPath();
    ctx.moveTo(s0[0], s0[1]);
    ctx.lineTo(s1[0], s1[1]);
    ctx.stroke();
    const hp = apply2(state.a, state.b, state.c, state.d, -6, k);
    const hq = apply2(state.a, state.b, state.c, state.d, 6, k);
    const t0 = to(hp[0], hp[1]);
    const t1 = to(hq[0], hq[1]);
    ctx.beginPath();
    ctx.moveTo(t0[0], t0[1]);
    ctx.lineTo(t1[0], t1[1]);
    ctx.stroke();
  }
  ctx.restore();

  const eigenLabels = [];
  if (stageReached("intuition")) {
    ctx.save();
    ctx.strokeStyle = ink.ink;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const t = (i / 64) * Math.PI * 2;
      const p = to(Math.cos(t), Math.sin(t));
      if (i === 0) ctx.moveTo(p[0], p[1]);
      else ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke();
    ctx.strokeStyle = ink.accent;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const t = (i / 64) * Math.PI * 2;
      const image = apply2(state.a, state.b, state.c, state.d, Math.cos(t), Math.sin(t));
      const p = to(image[0], image[1]);
      if (i === 0) ctx.moveTo(p[0], p[1]);
      else ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke();
    ctx.restore();

    spec.real.forEach((pair, index) => {
      const seg = clipLine(ox, oy, pair.v[0] * unit, -pair.v[1] * unit, w, h);
      if (!seg) return;
      ctx.save();
      ctx.strokeStyle = ink.teal;
      ctx.lineWidth = hot === "lambda" ? 2.4 : 1.5;
      ctx.setLineDash(index === 0 ? [7, 5] : [2, 5]);
      ctx.globalAlpha = !hot || hot === "lambda" ? 1 : 0.35;
      ctx.beginPath();
      ctx.moveTo(seg[0][0], seg[0][1]);
      ctx.lineTo(seg[1][0], seg[1][1]);
      ctx.stroke();
      ctx.restore();
      const reachPx = Math.min(box.innerW, box.innerH) * 0.36;
      const lx = Math.min(box.right - 4, Math.max(box.left + 4, ox + pair.v[0] * reachPx));
      const ly = Math.min(box.bottom - 4, Math.max(box.top + 4, oy - pair.v[1] * reachPx));
      eigenLabels.push({
        text: stageReached("bridge") ? `λ = ${fmt(pair.lambda, 2)}` : "no twist",
        x: lx,
        y: ly,
      });
    });
  }
  for (const label of eigenLabels) {
    drawLabel(ctx, label.text, label.x, label.y, {
      size: 13,
      color: ink.teal,
      align: "center",
    });
  }

  const tip = to(info.vx, info.vy);
  const image = to(info.wx, info.wy);
  ctx.save();
  ctx.globalAlpha = !hot || hot === "vector" ? 1 : 0.28;
  ctx.strokeStyle = ink.ink;
  ctx.fillStyle = ink.ink;
  ctx.lineWidth = hot === "vector" ? 3.4 : 2.4;
  ctx.lineCap = "round";
  drawArrow(ctx, ox, oy, tip[0], tip[1]);
  grabHandle(ctx, tip[0], tip[1], { r: 7, color: ink.ink });
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = !hot || hot === "lambda" ? 1 : 0.28;
  ctx.strokeStyle = ink.accent;
  ctx.fillStyle = ink.accent;
  ctx.lineWidth = hot === "lambda" ? 3.4 : 2.4;
  ctx.lineCap = "round";
  drawArrow(ctx, ox, oy, image[0], image[1]);
  ctx.restore();

  if (info.outLen > 0.08 && info.twist > 0.04) {
    const a0 = Math.atan2(-(info.vy), info.vx);
    const a1 = Math.atan2(-(info.wy), info.wx);
    ctx.strokeStyle = ink.accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(ox, oy, 36, a0, a1, false);
    ctx.stroke();
  }

  if (stageReached("intuition") && spec.real.length === 0) {
    drawLabel(ctx, "Every arrow turns", w / 2, box.top, { size: 13, color: ink.accentDeep });
  }
  paintReveal(ctx, w, h);
}

function render() {
  const info = describe();
  const degrees = (info.twist * 180) / Math.PI;
  const aligned = info.outLen >= 0.05 && degrees < 2.6;
  const twistCard = document.getElementById("twist-card");
  twistCard.classList.toggle("is-eigen", aligned);
  let twistText = `${fmt(degrees, 0)}°`;
  if (info.outLen < 0.05) twistText = "crushed";
  else if (aligned) twistText = "0° · lined up";
  document.getElementById("twist-read").textContent = twistText;
  document.getElementById("scale-read").textContent = info.outLen < 0.05 ? "0" : `× ${fmt(info.scale, 2)}`;
  const lambdas = info.spec.real.map((pair) => fmt(pair.lambda, 2));
  document.getElementById("lambda-read").textContent = lambdas.length ? lambdas.join(", ") : "none real";
  const det = info.spec.det;
  document.getElementById("det-read").textContent = `${fmt(det, 2)} · areas × ${fmt(Math.abs(det), 2)}`;
  document.getElementById("matrix-view").innerHTML = [state.a, state.b, state.c, state.d]
    .map((n) => `<span>${fmt(n, 2)}</span>`)
    .join("");
  const stage = currentStage();
  document.getElementById("prompt").textContent = prompts[stage] || prompts.hook;
  document.getElementById("callout").textContent = aligned
    ? "The red arrow lies on the black one."
    : `The red arrow is ${fmt(degrees, 0)}° off the black one.`;
  markSuccess(stage === "hook" && aligned);
  canvas.setAttribute(
    "aria-label",
    `Stretch entries ${fmt(state.a, 2)}, ${fmt(state.b, 2)}, ${fmt(state.c, 2)}, ${fmt(state.d, 2)}. Arrow at ${fmt((state.angle * 180) / Math.PI, 0)} degrees. Twist ${twistText}. Stretch ${fmt(info.scale, 2)}.`,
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

  const angle = bindRange(document.getElementById("angle"), {
    format: (v) => `${Math.round(v)}°`,
    onInput: (v) => {
      if (syncing) return;
      state.angle = (v * Math.PI) / 180;
      render();
    },
  });

  const sliders = {};
  for (const key of ["a", "b", "c", "d"]) {
    sliders[key] = bindRange(document.getElementById(key), {
      format: (v) => fmt(v, 2),
      onInput: (v) => {
        if (syncing) return;
        state[key] = v;
        document.querySelectorAll("[data-matrix]").forEach((btn) => btn.setAttribute("aria-pressed", "false"));
        render();
      },
    });
  }

  function setMatrix(a, b, c, d, label) {
    state.a = a;
    state.b = b;
    state.c = c;
    state.d = d;
    syncing = true;
    sliders.a.set(a);
    sliders.b.set(b);
    sliders.c.set(c);
    sliders.d.set(d);
    syncing = false;
    document.querySelectorAll("[data-matrix]").forEach((btn) => {
      const same = btn.dataset.matrix === [a, b, c, d].join(",");
      btn.setAttribute("aria-pressed", same ? "true" : "false");
    });
    if (label) announce(label);
    render();
  }

  function setAngle(deg) {
    const wrapped = ((deg % 360) + 360) % 360;
    state.angle = (wrapped * Math.PI) / 180;
    syncing = true;
    angle.set(wrapped);
    syncing = false;
    render();
  }

  document.querySelectorAll("[data-matrix]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [a, b, c, d] = btn.dataset.matrix.split(",").map(Number);
      setMatrix(a, b, c, d, btn.textContent.trim());
    });
  });

  function drag(event) {
    const pos = pointerPos(event);
    const mx = (pos.x - layout.ox) / layout.unit;
    const my = (layout.oy - pos.y) / layout.unit;
    const len = Math.hypot(mx, my);
    if (len < 0.08) return;
    state.length = Math.min(1.8, Math.max(0.45, len));
    setAngle((Math.atan2(my, mx) * 180) / Math.PI);
  }

  canvas.addEventListener("pointerdown", (event) => {
    dragging = true;
    canvas.setPointerCapture(event.pointerId);
    drag(event);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (dragging) drag(event);
  });
  canvas.addEventListener("pointerup", () => {
    dragging = false;
    const info = describe();
    announce(document.getElementById("twist-read").textContent + ", stretch " + document.getElementById("scale-read").textContent);
    void info;
  });
  canvas.addEventListener("pointercancel", () => {
    dragging = false;
  });

  onScenario("axes", {
    setup: () => {
      setMatrix(2, 0, 0, 0.5, "Stretch");
      setAngle(38);
    },
    reveal: () => {
      setMatrix(2, 0, 0, 0.5, "Stretch");
      setAngle(0);
    },
  });
  onScenario("rotate", {
    setup: () => {
      setMatrix(0, -1, 1, 0, "Turn");
      setAngle(30);
    },
    reveal: () => {
      setMatrix(0, -1, 1, 0, "Turn");
      setAngle(70);
    },
  });
  onScenario("double", {
    setup: () => {
      setMatrix(2, 0, 0, 0.5, "Stretch");
      setAngle(0);
    },
    reveal: () => {
      setMatrix(4, 0, 0, 1, "Doubled");
      setAngle(0);
    },
  });

  window.addEventListener("ninti:stage", render);

  render();
});
