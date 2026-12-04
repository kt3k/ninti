import { bayesCounts } from "../../../../assets/js/math.js";
import { bindRange, setupCanvas } from "../../../../assets/js/kit.js";

const state = {
  prevalence: 0.01,
  sensitivity: 1,
  falsePositive: 0.05,
  scene: "clinic",
};

const canvas = document.getElementById("crowd");
const tally = document.getElementById("tally");
const catchline = document.getElementById("catchline");
const ratio = document.getElementById("ratio");

function counts() {
  return bayesCounts({
    prevalence: state.prevalence,
    sensitivity: state.sensitivity,
    falsePositive: state.falsePositive,
    population: 100,
  });
}

function words(scene) {
  if (scene === "mail") {
    return { real: "spam", other: "real mail", tool: "filter", realNoun: "spam" };
  }
  return { real: "sick", other: "healthy", tool: "test", realNoun: "sick" };
}

function cellOf(index, counted) {
  const sick = index < counted.sick;
  const positive = sick ? index < counted.tp : index - counted.sick < counted.fp;
  return { sick, positive };
}

function draw(ctx, { w, h }) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#f7f3ea";
  ctx.fillRect(0, 0, w, h);
  const counted = counts();
  const pad = 14;
  const gap = 5;
  const cell = Math.max(4, Math.min((w - pad * 2 - gap * 9) / 10, (h - pad * 2 - gap * 9) / 10));
  const gridW = cell * 10 + gap * 9;
  const gridH = cell * 10 + gap * 9;
  const ox = (w - gridW) / 2;
  const oy = (h - gridH) / 2;
  for (let i = 0; i < 100; i += 1) {
    const info = cellOf(i, counted);
    const x = ox + (i % 10) * (cell + gap) + cell / 2;
    const y = oy + Math.floor(i / 10) * (cell + gap) + cell / 2;
    const r = cell * 0.34;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (info.positive && info.sick) {
      ctx.fillStyle = "#0b6e4f";
      ctx.fill();
    } else if (info.positive) {
      ctx.fillStyle = "#c2410c";
      ctx.fill();
    } else {
      ctx.fillStyle = "#f7f3ea";
      ctx.fill();
      ctx.lineWidth = info.sick ? 2 : 1.5;
      ctx.strokeStyle = info.sick ? "#0b6e4f" : "#8aa396";
      ctx.stroke();
    }
    if (info.sick) {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.8, r * 0.28), 0, Math.PI * 2);
      ctx.fillStyle = info.positive ? "#d8fff2" : "#0b6e4f";
      ctx.fill();
    }
  }
}

function sentence(counted, scene) {
  const w = words(scene);
  if (counted.positives === 0) {
    return `The ${w.tool} flags nobody. There is no yes to read.`;
  }
  const verb = counted.tp === 1 ? "is" : "are";
  const otherVerb = counted.fp === 1 ? "is" : "are";
  return `${counted.tp} of the ${counted.positives} flags ${verb} ${w.real}. ${counted.fp} ${otherVerb} ${w.other}.`;
}

function catchSentence(counted, scene) {
  const w = words(scene);
  if (counted.sick === 0) return `Nobody is ${w.real}, so a flag cannot be ${w.real}.`;
  return `The ${w.tool} catches ${counted.tp} of ${counted.sick} ${w.real}. That catch count is not the chance a flag is ${w.real}.`;
}

const view = setupCanvas(canvas, draw);

function render() {
  const counted = counts();
  const line = sentence(counted, state.scene);
  tally.textContent = line;
  catchline.textContent = catchSentence(counted, state.scene);
  ratio.innerHTML = counted.positives === 0
    ? "—"
    : `${counted.tp} <span>/ ${counted.positives}</span>`;
  canvas.setAttribute("aria-label", line);
  const w = words(state.scene);
  document.getElementById("real-noun").textContent = w.realNoun;
  document.getElementById("tool-noun").textContent = w.tool;
  document.getElementById("legend-real").textContent = `Filled with a pale center: ${w.real} and flagged`;
  document.getElementById("legend-false").textContent = `Filled, no center: ${w.other} and flagged`;
  view.redraw();
}

const sick = bindRange(document.getElementById("sick"), {
  format: (value) => `${value} of 100`,
  onInput: (value) => {
    state.prevalence = value / 100;
    render();
  },
});
const caught = bindRange(document.getElementById("catch"), {
  format: (value) => `${value}%`,
  onInput: (value) => {
    state.sensitivity = value / 100;
    render();
  },
});
const misses = bindRange(document.getElementById("false"), {
  format: (value) => `${value}%`,
  onInput: (value) => {
    state.falsePositive = value / 100;
    render();
  },
});

const presets = {
  rare: { sick: 1, catch: 100, miss: 5, scene: "clinic" },
  common: { sick: 40, catch: 90, miss: 10, scene: "clinic" },
  mail: { sick: 5, catch: 100, miss: 10, scene: "mail" },
};

function applyScene(scene) {
  state.scene = scene;
  document.querySelectorAll("[data-scene]").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.scene === scene ? "true" : "false");
  });
}

function applyPreset(name) {
  const preset = presets[name];
  applyScene(preset.scene);
  sick.set(preset.sick);
  caught.set(preset.catch);
  misses.set(preset.miss);
}

document.querySelectorAll("[data-scene]").forEach((button) => {
  button.addEventListener("click", () => {
    applyScene(button.dataset.scene);
    render();
  });
});
document.querySelectorAll("[data-preset]").forEach((button) => {
  button.addEventListener("click", () => applyPreset(button.dataset.preset));
});

render();
