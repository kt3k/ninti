import { apply2 } from "../../../../assets/js/math.js";

const canvas = document.getElementById("plane");
const readout = document.getElementById("readout");
let angle = 0;
let mode = "stretch";

function vector() {
  const rad = (angle * Math.PI) / 180;
  return [Math.cos(rad), Math.sin(rad)];
}

function imageOf(v) {
  if (mode === "turn") return apply2(0, -1, 1, 0, v[0], v[1]);
  return apply2(2, 0, 0, 0.5, v[0], v[1]);
}

function draw(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const unit = Math.min(w, h) * 0.28;
  ctx.strokeStyle = "#d5dde3";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(16, cy);
  ctx.lineTo(w - 16, cy);
  ctx.moveTo(cx, 16);
  ctx.lineTo(cx, h - 16);
  ctx.stroke();
  const v = vector();
  const im = imageOf(v);
  arrow(ctx, cx, cy, cx + v[0] * unit, cy - v[1] * unit, "#14202b", 3);
  const scale = mode === "turn" ? 1 : 0.55;
  arrow(ctx, cx, cy, cx + im[0] * unit * scale, cy - im[1] * unit * scale, "#0f6e8c", 3);
}

function arrow(ctx, x0, y0, x1, y1, color, width) {
  const ang = Math.atan2(y1 - y0, x1 - x0);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - 12 * Math.cos(ang - 0.4), y1 - 12 * Math.sin(ang - 0.4));
  ctx.lineTo(x1 - 12 * Math.cos(ang + 0.4), y1 - 12 * Math.sin(ang + 0.4));
  ctx.closePath();
  ctx.fill();
}

function render() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(2, rect.width);
  const h = Math.max(2, rect.height);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw(ctx, w, h);
  const text = mode === "turn"
    ? "A quarter turn moves every arrow off its line."
    : angle % 180 === 0
      ? "This arrow stays on its line and only changes length."
      : angle % 180 === 90
        ? "The vertical arrow stays on its line and only changes length."
        : "This arrow leaves its line. The stretch turned it.";
  readout.textContent = text;
  canvas.setAttribute("aria-label", text);
}

function setAngle(next) {
  mode = "stretch";
  angle = next;
  document.getElementById("turn").setAttribute("aria-pressed", "false");
  document.querySelectorAll("[data-angle]").forEach((button) => {
    button.setAttribute("aria-pressed", Number(button.dataset.angle) === next ? "true" : "false");
  });
  render();
}

document.querySelectorAll("[data-angle]").forEach((button) => {
  button.addEventListener("click", () => setAngle(Number(button.dataset.angle)));
});
document.getElementById("turn").addEventListener("click", () => {
  mode = "turn";
  document.querySelectorAll("[data-angle]").forEach((button) => button.setAttribute("aria-pressed", "false"));
  document.getElementById("turn").setAttribute("aria-pressed", "true");
  render();
});

function aim(event) {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left - rect.width / 2;
  const y = rect.height / 2 - (event.clientY - rect.top);
  mode = "stretch";
  angle = Math.round((Math.atan2(y, x) * 180) / Math.PI);
  document.getElementById("turn").setAttribute("aria-pressed", "false");
  document.querySelectorAll("[data-angle]").forEach((button) => button.setAttribute("aria-pressed", "false"));
  render();
}
canvas.addEventListener("pointerdown", (event) => {
  canvas.setPointerCapture(event.pointerId);
  aim(event);
});
canvas.addEventListener("pointermove", (event) => {
  if (event.buttons) aim(event);
});
new ResizeObserver(() => render()).observe(canvas);
render();
