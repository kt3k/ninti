import { clear, drawLabel, labeledSplitBar, layout } from "../../../../assets/js/draw.js";
import { bayesCounts } from "../../../../assets/js/math.js";
import {
  announce,
  bindRange,
  currentStage,
  hotTerm,
  ink,
  markSuccess,
  onHotTerm,
  onScenario,
  paintReveal,
  setupCanvas,
  stageReached,
  start,
} from "../../../../assets/js/ninti.js";

const nounsFor = {
  disease: {
    prior: "How many are sick",
    sens: "Share of sick people the test catches",
    fpr: "Share of healthy people the test flags",
    group: "sick",
    healthy: "healthy",
    crowd: "people",
    flags: "positive tests",
    filter: "test",
    inLabel: "Sick people",
    outLabel: "Healthy people",
    legendIn: "Flagged and sick",
    legendOut: "Flagged and healthy",
  },
  spam: {
    prior: "How many are spam",
    sens: "Share of spam the filter catches",
    fpr: "Share of real mail the filter flags",
    group: "spam",
    healthy: "real mail",
    crowd: "emails",
    flags: "spam flags",
    filter: "filter",
    inLabel: "Spam messages",
    outLabel: "Real mail",
    legendIn: "Flagged spam",
    legendOut: "Flagged real mail",
  },
};

const state = {
  prevalence: 0.12,
  sensitivity: 0.9,
  falsePositive: 0.1,
  scene: "disease",
};

const prompts = {
  hook: "Shrink the sick group.",
  intuition: "Change the test. Read the count under the grid.",
  bridge: "Tap a word. The grid answers.",
  formal: "The fraction is the flag bar, written down.",
  predict: "The picture is the case this question asks about.",
  transfer: "Switch the story to mail.",
};

function cellOf(index, counts) {
  const sick = index < counts.sick;
  const positive = sick ? index < counts.tp : index - counts.sick < counts.fp;
  return {
    sick,
    positive,
    tp: sick && positive,
    fp: !sick && positive,
  };
}

function emphasis(cell, term) {
  if (!term) return 1;
  const on = {
    prior: cell.sick,
    priorNot: !cell.sick,
    likelihood: cell.sick,
    falsePositive: !cell.sick,
    evidence: cell.positive,
    posterior: cell.positive,
  }[term];
  if (on === undefined) return 1;
  return on ? 1 : 0.14;
}

function wantsRing(cell, term) {
  if (term === "likelihood" || term === "posterior") return cell.tp;
  if (term === "falsePositive") return cell.fp;
  if (term === "evidence") return cell.positive;
  if (term === "prior") return cell.sick;
  if (term === "priorNot") return !cell.sick;
  return false;
}

function drawPerson(ctx, x, y, size, cell, term) {
  const alpha = emphasis(cell, term);
  const cx = x + size / 2;
  const cy = y + size / 2;
  const r = size * 0.36;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  if (cell.positive) {
    ctx.fillStyle = cell.sick ? ink.teal : ink.accent;
    ctx.fill();
  } else {
    ctx.fillStyle = cell.sick ? ink.tealWash : ink.canvas;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = cell.sick ? ink.teal : ink.line;
    ctx.stroke();
  }
  if (cell.sick) {
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1.6, r * 0.22), 0, Math.PI * 2);
    ctx.fillStyle = cell.positive ? "#f4fffd" : ink.teal;
    ctx.fill();
  }
  if (wantsRing(cell, term)) {
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2.2, 0, Math.PI * 2);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = ink.ink;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFlagBar(ctx, x, y, w, counts) {
  const total = counts.positives;
  if (total === 0) {
    drawLabel(ctx, "No flags yet", x + w / 2, y + 28, { size: 13, color: ink.soft });
    return;
  }
  const parts = [];
  if (counts.tp > 0) parts.push({ ratio: counts.tp / total, fill: ink.teal, label: `${counts.tp} true`, color: ink.ink });
  if (counts.fp > 0) parts.push({ ratio: counts.fp / total, fill: ink.accent, label: `${counts.fp} false`, color: ink.ink });
  if (!parts.length) return;
  labeledSplitBar(ctx, x, y, w, 28, parts, "Among the flags");
}

function draw(ctx, { w, h }) {
  clear(ctx, w, h);
  const counts = bayesCounts(state);
  const showTest = stageReached("intuition");
  const term = hotTerm();
  const box = layout(w, h, { margin: Math.max(14, Math.min(22, Math.round(Math.min(w, h) * 0.04))) });
  const barBlock = showTest ? 70 : 0;
  const availW = box.innerW;
  const availH = Math.max(20, box.innerH - barBlock);
  const gap = Math.max(3, Math.min(7, availW * 0.012));
  const cell = Math.max(2, Math.min((availW - gap * 9) / 10, (availH - gap * 9) / 10));
  const gridW = cell * 10 + gap * 9;
  const gridH = cell * 10 + gap * 9;
  const originX = box.left + (availW - gridW) / 2;
  const originY = box.top + (availH - gridH) / 2;
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const info = cellOf(i, counts);
    const painted = showTest ? info : { ...info, positive: false, tp: false, fp: false };
    drawPerson(ctx, originX + c * (cell + gap), originY + r * (cell + gap), cell, painted, showTest ? term : term === "prior" || term === "priorNot" ? term : null);
  }
  if (showTest) {
    drawFlagBar(ctx, box.left, originY + gridH + 10, box.innerW, counts);
  }
  paintReveal(ctx, w, h);
}

const canvas = document.getElementById("grid");
const callout = document.getElementById("callout");
const prompt = document.getElementById("prompt");

function sentence(counts, nouns, showTest) {
  if (!showTest) {
    if (counts.sick === 0) return `None of these ${counts.N} ${nouns.crowd} are ${nouns.group}.`;
    if (counts.sick === 1) return `1 of these ${counts.N} ${nouns.crowd} is ${nouns.group}.`;
    return `${counts.sick} of these ${counts.N} ${nouns.crowd} are ${nouns.group}.`;
  }
  if (counts.positives === 0) return `The ${nouns.filter} flags nobody.`;
  const verb = counts.tp === 1 ? "is" : "are";
  return `${counts.tp} of ${counts.positives} ${nouns.flags} ${verb} truly ${nouns.group}.`;
}

let view;
function render() {
  const nouns = nounsFor[state.scene];
  const counts = bayesCounts(state);
  const stage = currentStage();
  const showTest = stageReached("intuition");
  callout.textContent = sentence(counts, nouns, showTest);
  prompt.textContent = prompts[stage] || prompts.hook;
  document.getElementById("prior-label").textContent = nouns.prior;
  document.getElementById("sens-label").textContent = nouns.sens;
  document.getElementById("fpr-label").textContent = nouns.fpr;
  document.getElementById("in-label").textContent = nouns.inLabel;
  document.getElementById("out-label").textContent = nouns.outLabel;
  document.getElementById("legend-in").textContent = nouns.legendIn;
  document.getElementById("legend-out").textContent = nouns.legendOut;
  document.getElementById("in-read").textContent = String(counts.sick);
  document.getElementById("out-read").textContent = String(counts.healthy);
  document.getElementById("n-tp").textContent = String(counts.tp);
  document.getElementById("n-fp").textContent = String(counts.fp);
  markSuccess(stage === "hook" && counts.sick <= 8);
  canvas.setAttribute("aria-label", callout.textContent);
  view?.redraw();
}

start(() => {
  view = setupCanvas(canvas, draw);
  onHotTerm(() => view.redraw());

  const prevalence = bindRange(document.getElementById("prev"), {
    format: (v) => `${v} of 100`,
    onInput: (v) => {
      state.prevalence = v / 100;
      render();
    },
  });
  const sensitivity = bindRange(document.getElementById("sens"), {
    format: (v) => `${v}%`,
    onInput: (v) => {
      state.sensitivity = v / 100;
      render();
    },
  });
  const fpr = bindRange(document.getElementById("fpr"), {
    format: (v) => `${v}%`,
    onInput: (v) => {
      state.falsePositive = v / 100;
      render();
    },
  });

  function setScene(scene) {
    state.scene = scene;
    document.querySelectorAll("[data-scene]").forEach((other) => {
      other.setAttribute("aria-pressed", other.dataset.scene === scene ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-scene]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setScene(btn.dataset.scene);
      render();
      announce(state.scene === "spam" ? "Story switched to a spam filter." : "Story switched to a disease test.");
    });
  });

  onScenario("rarity", {
    setup: () => {
      setScene("disease");
      prevalence.set(20);
      sensitivity.set(90);
      fpr.set(8);
    },
    reveal: () => {
      setScene("disease");
      prevalence.set(3);
      sensitivity.set(90);
      fpr.set(8);
    },
  });
  onScenario("nofalse", {
    setup: () => {
      setScene("disease");
      prevalence.set(12);
      sensitivity.set(90);
      fpr.set(10);
    },
    reveal: () => {
      prevalence.set(12);
      sensitivity.set(90);
      fpr.set(0);
    },
  });
  onScenario("classic", {
    setup: () => {
      setScene("disease");
      prevalence.set(1);
      sensitivity.set(100);
      fpr.set(5);
    },
    reveal: () => {
      setScene("disease");
      prevalence.set(1);
      sensitivity.set(100);
      fpr.set(5);
    },
  });

  window.addEventListener("ninti:stage", render);

  render();
});
