import { clear, haloText } from "../../assets/js/draw.js";
import {
  bindRange,
  fmt,
  hotTerm,
  ink,
  onHotTerm,
  paintReveal,
  setupCanvas,
  start,
} from "../../assets/js/ninti.js";

const state = { x: 1.2 };
const canvas = document.getElementById("line");
let view;

const prompts = {
  hook: "Drag the slider. The dot moves.",
  intuition: "Watch which side of the center tick the dot uses.",
  bridge: "Hover x or the word place.",
  formal: "The statement is the picture: the dot marks x.",
  predict: "Guess, then show the case.",
  transfer: "Send the dot to the left on purpose.",
};

function draw(ctx, { w, h }) {
  clear(ctx, w, h, "#f6f1e6");
  const hot = hotTerm();
  const mid = h / 2;
  const left = 28;
  const right = w - 28;
  ctx.strokeStyle = "#cfc6b6";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, mid);
  ctx.lineTo(right, mid);
  ctx.stroke();
  for (let tick = -2; tick <= 2; tick++) {
    const x = left + ((tick + 2) / 4) * (right - left);
    ctx.beginPath();
    ctx.moveTo(x, mid - 8);
    ctx.lineTo(x, mid + 8);
    ctx.stroke();
  }
  const px = left + ((state.x + 2) / 4) * (right - left);
  ctx.fillStyle = hot === "place" ? ink.teal : ink.ink;
  ctx.beginPath();
  ctx.arc(px, mid, hot === "value" ? 9 : 7, 0, Math.PI * 2);
  ctx.fill();
  haloText(ctx, fmt(state.x, 1), px, mid - 18, { size: 13, color: ink.ink });
  paintReveal(ctx, w, h);
}

function render() {
  const stage = document.documentElement.dataset.stage || "hook";
  document.getElementById("prompt").textContent = prompts[stage] || prompts.hook;
  document.getElementById("callout").textContent = `The dot is at ${fmt(state.x, 1)}.`;
  canvas.setAttribute("aria-label", `Number line. The dot is at ${fmt(state.x, 1)}.`);
  view?.redraw();
}

start(() => {
  view = setupCanvas(canvas, draw);
  onHotTerm(() => view.redraw());
  const slider = bindRange(document.getElementById("x"), {
    format: (value) => fmt(value, 1),
    onInput: (value) => {
      state.x = value;
      render();
    },
  });
  window.addEventListener("ninti:stage", render);
  window.addEventListener("ninti:apply", (event) => {
    if (event.detail.id === "sign") slider.set(1.5);
    if (event.detail.id === "zero") slider.set(0);
  });
  render();
});
