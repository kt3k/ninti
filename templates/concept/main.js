import { clear, drawAxis, drawLabel, layout } from "../../assets/js/draw.js";
import {
  bindRange,
  currentStage,
  fmt,
  hotTerm,
  ink,
  markSuccess,
  onHotTerm,
  onScenario,
  paintReveal,
  setupCanvas,
  start,
} from "../../assets/js/ninti.js";

const state = { x: 1.2 };
const canvas = document.getElementById("line");
let view;

const prompts = {
  hook: "The dot follows the value.",
  intuition: "Watch which side of the center tick the dot uses.",
  bridge: "Tap the number or the place.",
  formal: "The statement is the picture: the dot marks the number.",
  predict: "The picture is the case this question asks about.",
  transfer: "Send the dot to the left on purpose.",
};

function draw(ctx, { w, h }) {
  clear(ctx, w, h);
  const hot = hotTerm();
  const box = layout(w, h, { margin: 28 });
  const mid = box.cy;
  const left = box.left;
  const right = box.right;
  drawAxis(ctx, box, { y: mid, yAxis: false, color: ink.line });
  ctx.strokeStyle = ink.ink;
  ctx.lineWidth = 2;
  for (let tick = -2; tick <= 2; tick++) {
    const x = left + ((tick + 2) / 4) * (right - left);
    ctx.beginPath();
    ctx.moveTo(x, mid - 8);
    ctx.lineTo(x, mid + 8);
    ctx.stroke();
  }
  const px = left + ((state.x + 2) / 4) * (right - left);
  ctx.fillStyle = hot === "place" || hot === "origin" ? ink.teal : ink.ink;
  ctx.beginPath();
  ctx.arc(px, mid, hot === "value" ? 9 : 7, 0, Math.PI * 2);
  ctx.fill();
  drawLabel(ctx, fmt(state.x, 1), px, mid - 18, { size: 13, color: ink.ink });
  paintReveal(ctx, w, h);
}

function render() {
  const stage = currentStage();
  const side = state.x < 0 ? "left" : state.x > 0 ? "right" : "on";
  document.getElementById("prompt").textContent = prompts[stage] || prompts.hook;
  const sentence = state.x === 0
    ? "The dot is on the center tick."
    : `The dot is at ${fmt(state.x, 1)}, on the ${side} of center.`;
  document.getElementById("callout").textContent = sentence;
  document.getElementById("place-read").textContent = fmt(state.x, 1);
  markSuccess(stage === "hook" && state.x < 0);
  canvas.setAttribute("aria-label", `Number line. ${sentence}`);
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
  onScenario("sign", {
    setup: () => slider.set(0.4),
    reveal: () => slider.set(1.5),
  });
  onScenario("zero", {
    setup: () => slider.set(1.2),
    reveal: () => slider.set(0),
  });
  window.addEventListener("ninti:stage", render);
  render();
});
