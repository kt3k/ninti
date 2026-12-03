import { clear, haloText } from "../../assets/js/draw.js";
import { bayesCounts } from "../../assets/js/math.js";
import {
  announce,
  bindRange,
  fmtPct,
  hotTerm,
  ink,
  onHotTerm,
  paintReveal,
  setupCanvas,
  stageReached,
  start,
} from "../../assets/js/ninti.js";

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
    inLabel: "Sick",
    outLabel: "Healthy",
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
    inLabel: "Spam",
    outLabel: "Real mail",
  },
};

const state = {
  prevalence: 0.12,
  sensitivity: 0.9,
  falsePositive: 0.1,
  scene: "disease",
};

const prompts = {
  hook: "Drag rarity. No test yet.",
  intuition: "Change the test. Read the count under the grid.",
  bridge: "Hover a symbol. The grid answers.",
  formal: "The fraction is the flag bar, written down.",
  predict: "Guess before you show the case.",
  transfer: "Switch the story to mail. Keep the sliders.",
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
    ctx.fillStyle = cell.sick ? "#d7eeea" : "#efe8da";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = cell.sick ? ink.teal : "#c4baa8";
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

function drawFlagBar(ctx, x, y, w, h, counts) {
  const total = counts.positives;
  ctx.fillStyle = "#efe8da";
  ctx.fillRect(x, y, w, h);
  if (total === 0) {
    haloText(ctx, "No flags yet", x + w / 2, y + h / 2, { size: 14, color: ink.soft });
    return;
  }
  const tpW = (w * counts.tp) / total;
  ctx.fillStyle = ink.teal;
  ctx.fillRect(x, y, tpW, h);
  ctx.fillStyle = ink.accent;
  ctx.fillRect(x + tpW, y, w - tpW, h);
  if (tpW > 52) {
    haloText(ctx, `${counts.tp} true`, x + tpW / 2, y + h / 2, { size: 13, color: "#f7fffd" });
  }
  if (counts.fp > 0 && w - tpW > 52) {
    haloText(ctx, `${counts.fp} false`, x + tpW + (w - tpW) / 2, y + h / 2, { size: 13, color: "#fff7f2" });
  }
}

function draw(ctx, { w, h }) {
  clear(ctx, w, h, "#f6f1e6");
  const counts = bayesCounts(state);
  const showTest = stageReached("intuition");
  const term = hotTerm();
  const gap = w < 520 ? 4 : 6;
  const barBlock = showTest ? 78 : 8;
  const side = 18;
  const top = 16;
  const cell = Math.max(
    1,
    Math.min(
      (w - side * 2 - gap * 9) / 10,
      (h - top - barBlock - gap * 9 - 8) / 10,
    ),
  );
  const gridW = cell * 10 + gap * 9;
  const gridH = cell * 10 + gap * 9;
  const blockH = gridH + (showTest ? 74 : 0);
  const originX = (w - gridW) / 2;
  const originY = Math.max(top, (h - blockH) / 2);
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const info = cellOf(i, counts);
    const painted = showTest ? info : { ...info, positive: false, tp: false, fp: false };
    drawPerson(ctx, originX + c * (cell + gap), originY + r * (cell + gap), cell, painted, showTest ? term : term === "prior" || term === "priorNot" ? term : null);
  }
  if (showTest) {
    const y = originY + gridH + 16;
    const barX = side;
    const barW = w - side * 2;
    haloText(ctx, "Among the flags only", barX, y, { align: "left", size: 12, color: ink.soft, weight: 600 });
    drawFlagBar(ctx, barX, y + 12, barW, 36, counts);
  }
  paintReveal(ctx, w, h);
}

const canvas = document.getElementById("grid");
const callout = document.getElementById("callout");
const detail = document.getElementById("detail");
const prompt = document.getElementById("prompt");

function sentence(counts, nouns, showTest) {
  if (!showTest) {
    if (counts.sick === 0) return `None of these ${counts.N} ${nouns.crowd} are ${nouns.group}.`;
    if (counts.sick === 1) return `1 of these ${counts.N} ${nouns.crowd} is ${nouns.group}.`;
    return `${counts.sick} of these ${counts.N} ${nouns.crowd} are ${nouns.group}.`;
  }
  if (counts.positives === 0) return `The ${nouns.filter} flags nobody. There is nothing to update.`;
  return `${counts.tp} of the ${counts.positives} ${nouns.flags} are right.`;
}

let view;
function render() {
  const nouns = nounsFor[state.scene];
  const counts = bayesCounts(state);
  const showTest = stageReached("intuition");
  const bridge = stageReached("bridge");
  callout.textContent = sentence(counts, nouns, showTest);
  if (!showTest) {
    detail.textContent = "Filled dots are the group. Rings are everyone else. A test has not run.";
  } else if (!bridge) {
    detail.textContent = "A center dot means truly in the group. Fill means flagged. Flags without a dot are false alarms.";
  } else {
    detail.textContent = "Hover a symbol. The grid keeps the region that symbol names, and the bar under it is the posterior.";
  }
  prompt.textContent = prompts[document.documentElement.dataset.stage || "hook"] || prompts.hook;
  document.getElementById("prior-label").textContent = nouns.prior;
  document.getElementById("sens-label").textContent = nouns.sens;
  document.getElementById("fpr-label").textContent = nouns.fpr;
  document.getElementById("leg-in-label").textContent = nouns.inLabel;
  document.getElementById("leg-out-label").textContent = nouns.outLabel;
  document.getElementById("leg-in").hidden = showTest;
  document.getElementById("leg-out").hidden = showTest;
  document.getElementById("n-tp").textContent = String(counts.tp);
  document.getElementById("n-fp").textContent = String(counts.fp);
  document.getElementById("n-out").textContent = String(counts.healthy);
  document.getElementById("n-post").textContent = counts.posterior === null ? "—" : fmtPct(counts.posterior, 1);
  const label = `${callout.textContent} ${detail.textContent}`;
  canvas.setAttribute("aria-label", label);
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

  document.querySelectorAll("[data-scene]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.scene = btn.dataset.scene;
      document.querySelectorAll("[data-scene]").forEach((other) => {
        other.setAttribute("aria-pressed", other === btn ? "true" : "false");
      });
      render();
      announce(state.scene === "spam" ? "Story switched to a spam filter." : "Story switched to a disease test.");
    });
  });

  window.addEventListener("ninti:stage", render);
  window.addEventListener("ninti:apply", (event) => {
    const id = event.detail.id;
    if (id === "rarity") {
      prevalence.set(3);
      sensitivity.set(95);
      fpr.set(8);
    } else if (id === "nofalse") {
      prevalence.set(12);
      sensitivity.set(90);
      fpr.set(0);
    } else if (id === "classic") {
      prevalence.set(1);
      sensitivity.set(100);
      fpr.set(5);
    }
    announce("The grid is showing that case.");
  });

  render();
});
