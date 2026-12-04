/**
 * Ninti runtime.
 * Stages, term linking, predict-then-reveal, canvas sizing, accessible sliders,
 * and per-concept progress stored only in this browser.
 * v2 does not build a "So far" log. Visited steps on the rail are the way back.
 * Pages call start(setup). This file does not touch the DOM until start() or
 * paintCardProgress() runs.
 */
import { stageRoles } from "./manifest.js";

export const PROGRESS_KEY = "ninti-progress";

export const STAGES = ["hook", "intuition", "bridge", "formal", "predict", "transfer"];

export const ink = {
  paper: "#f4f0e6",
  paper2: "#e7e1d4",
  canvas: "#f7f3ea",
  ink: "#1c1915",
  soft: "#5c564e",
  line: "#ddd5c6",
  accent: "#b8431f",
  accentDeep: "#8e3014",
  teal: "#0e6d72",
  tealWash: "#d5ebe8",
  blue: "#1d4e89",
  green: "#1e5c40",
  gold: "#9a5b10",
  violet: "#3d4f63",
  white: "#fbf8f2",
  grid: "rgba(28, 25, 21, 0.12)",
};

const inkTokens = {
  paper: "--paper",
  paper2: "--paper-sunken",
  canvas: "--paper-canvas",
  ink: "--ink",
  soft: "--soft",
  line: "--line",
  accent: "--accent",
  accentDeep: "--accent-deep",
  teal: "--teal",
  tealWash: "--teal-wash",
  blue: "--blue",
  green: "--green",
  gold: "--gold",
  violet: "--violet",
  white: "--paper-raised",
  grid: "--grid",
};

/** Copy the shared CSS tokens onto `ink` so canvas code and the page match. */
export function syncInk() {
  const style = getComputedStyle(document.documentElement);
  for (const [key, name] of Object.entries(inkTokens)) {
    const value = style.getPropertyValue(name).trim();
    if (value) ink[key] = value;
  }
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function fmt(n, digits = 2) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  const v = Object.is(Number(n), -0) ? 0 : Number(n);
  if (v !== 0 && Math.abs(v) < 10 ** -(digits + 1)) return "0";
  return v.toLocaleString("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  });
}

export function fmtPct(n, digits = 1) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  return `${fmt(Number(n) * 100, digits)}%`;
}

export function stageOrder() {
  return STAGES.slice();
}

export function currentStage() {
  return document.documentElement.dataset.stage || STAGES[0];
}

export function stageReached(name) {
  const cur = STAGES.indexOf(currentStage());
  const need = STAGES.indexOf(name);
  if (cur < 0 || need < 0) return false;
  return cur >= need;
}

let hot = null;
let lockedTerm = null;
const hotListeners = new Set();

export function hotTerm() {
  return hot;
}

export function onHotTerm(fn) {
  hotListeners.add(fn);
  return () => hotListeners.delete(fn);
}

function paintHot() {
  const root = document.documentElement;
  if (hot) root.dataset.hotTerm = hot;
  else delete root.dataset.hotTerm;
  root.classList.toggle("has-hot-term", Boolean(hot));
  document.querySelectorAll("[data-term]").forEach((el) => {
    const on = Boolean(hot) && el.dataset.term === hot;
    el.classList.toggle("is-hot", on);
    if (el.tagName === "BUTTON") el.setAttribute("aria-pressed", on ? "true" : "false");
  });
  for (const fn of hotListeners) fn(hot);
}

function setHot(term) {
  const next = term || null;
  if (hot === next) return;
  hot = next;
  paintHot();
}

export function initSync(scope = document) {
  scope.addEventListener("pointerover", (event) => {
    const el = event.target.closest?.("[data-term]");
    if (!el || !scope.contains(el)) return;
    setHot(el.dataset.term);
  });
  scope.addEventListener("pointerout", (event) => {
    const el = event.target.closest?.("[data-term]");
    if (!el) return;
    const next = event.relatedTarget?.closest?.("[data-term]");
    if (next && next.dataset.term === el.dataset.term) return;
    const focused = document.activeElement?.closest?.("[data-term]");
    if (focused) {
      setHot(focused.dataset.term);
      return;
    }
    setHot(lockedTerm);
  });
  scope.addEventListener("click", (event) => {
    const el = event.target.closest?.("[data-term]");
    if (!el || !scope.contains(el)) {
      if (lockedTerm) {
        lockedTerm = null;
        setHot(null);
      }
      return;
    }
    const term = el.dataset.term;
    if (lockedTerm === term) {
      lockedTerm = null;
      setHot(null);
      return;
    }
    lockedTerm = term;
    setHot(term);
  });
  scope.addEventListener("focusin", (event) => {
    const el = event.target.closest?.("[data-term]");
    if (el) setHot(el.dataset.term);
  });
  scope.addEventListener("focusout", () => {
    requestAnimationFrame(() => {
      const active = document.activeElement?.closest?.("[data-term]");
      if (!active) setHot(null);
    });
  });
  scope.querySelectorAll("button[data-term]").forEach((el) => {
    if (!el.hasAttribute("aria-pressed")) el.setAttribute("aria-pressed", "false");
  });
}

let reveal = null;
let revealFrame = 0;

export function revealState() {
  return reveal;
}

/** Soft wash drawn over a canvas while a guess or a revealing case is in motion. */
export function paintReveal(ctx, w, h) {
  const rev = revealState();
  if (!rev || w < 4 || h < 4) return;
  const t = (performance.now() - rev.at) / 900;
  if (t < 0 || t > 1) return;
  const amount = Math.sin(Math.PI * Math.min(1, t));
  ctx.save();
  ctx.fillStyle = `rgba(184, 67, 31, ${0.04 + amount * 0.1})`;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = `rgba(184, 67, 31, ${0.35 + amount * 0.6})`;
  ctx.lineWidth = 2 + amount * 4;
  ctx.strokeRect(3, 3, Math.max(0, w - 6), Math.max(0, h - 6));
  ctx.restore();
}

function flashInstrument() {
  document.querySelectorAll("#instrument .canvas-frame").forEach((frame) => {
    frame.classList.remove("is-revealing");
    void frame.offsetWidth;
    frame.classList.add("is-revealing");
  });
}

function armReveal(detail) {
  reveal = { ...detail, at: performance.now() };
  const started = reveal.at;
  flashInstrument();
  window.dispatchEvent(new CustomEvent("ninti:reveal", { detail: reveal }));
  window.dispatchEvent(new CustomEvent("ninti:redraw"));
  cancelAnimationFrame(revealFrame);
  if (prefersReducedMotion()) {
    window.setTimeout(() => {
      if (reveal && reveal.at === started) {
        reveal = null;
        window.dispatchEvent(new CustomEvent("ninti:redraw"));
      }
    }, 60);
    return;
  }
  const tick = () => {
    if (!reveal || reveal.at !== started) return;
    if (performance.now() - started > 920) {
      reveal = null;
      window.dispatchEvent(new CustomEvent("ninti:redraw"));
      return;
    }
    window.dispatchEvent(new CustomEvent("ninti:redraw"));
    revealFrame = requestAnimationFrame(tick);
  };
  revealFrame = requestAnimationFrame(tick);
}

let liveTimer = 0;

export function announce(message) {
  const live = document.querySelector("[data-live]");
  if (!live || !message) return;
  window.clearTimeout(liveTimer);
  live.textContent = "";
  liveTimer = window.setTimeout(() => {
    live.textContent = message;
  }, 40);
}

function bindPredictForm(form) {
  const answer = form.dataset.answer;
  const feedback = form.querySelector("[data-feedback]");
  const explain = form.querySelector("[data-explain]");
  const apply = form.querySelector("[data-apply]");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const chosen = form.querySelector("input[type=radio]:checked");
    if (!chosen) {
      if (feedback) {
        feedback.hidden = false;
        feedback.dataset.state = "need";
        feedback.textContent = "Choose a guess first. A wrong guess still teaches; skipping does not.";
      }
      return;
    }
    const correct = chosen.value === answer;
    form.dataset.resolved = correct ? "correct" : "incorrect";
    if (feedback) {
      feedback.hidden = false;
      feedback.dataset.state = correct ? "correct" : "incorrect";
      feedback.textContent = correct
        ? form.dataset.correct || "Yes. That matches the picture."
        : form.dataset.incorrect || "Not quite. Look again at the picture, then read why.";
    }
    if (explain) explain.hidden = false;
    if (apply) apply.hidden = false;
    const detail = {
      id: form.dataset.predictId || "",
      correct,
      value: chosen.value,
      phase: "guess",
    };
    form.dispatchEvent(new CustomEvent("ninti:predict", { bubbles: true, detail }));
    runReveal(form);
    armReveal(detail);
    announce(feedback?.textContent || explain?.textContent || "");
    refreshPredictChrome();
  });
  apply?.addEventListener("click", () => {
    form.dataset.revealed = "true";
    const detail = { id: form.dataset.predictId || "", phase: "apply" };
    runReveal(form);
    form.dispatchEvent(new CustomEvent("ninti:apply", { bubbles: true, detail }));
    armReveal(detail);
    refreshPredictChrome();
  });
}

const scenarios = new Map();

/** Register the canvas setup for a prediction, and the reveal after the guess. */
export function onScenario(id, hooks) {
  scenarios.set(id, { ...scenarios.get(id), ...hooks });
}

function visiblePredictForm() {
  return [...document.querySelectorAll("[data-predict]")].find((form) => !form.hidden) || null;
}

function shown(el) {
  return Boolean(el) && !el.hidden && !el.closest("[hidden]");
}

export function readProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeProgress(index) {
  const slug = document.body?.dataset?.concept;
  if (!slug || slug === "template") return;
  const all = readProgress();
  const prev = all[slug] && typeof all[slug] === "object" ? all[slug] : {};
  const stage = Math.max(Number(prev.stage) || 1, index + 1);
  const completed = Boolean(prev.completed) || index === STAGES.length - 1;
  all[slug] = { stage, completed };
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
  } catch {
    /* Private mode can refuse storage. The page still works. */
  }
}

/**
 * Paint local progress on a landing card.
 * Resume names the step's role and opens that step. Completed opens the start.
 * Outcome: the label and the destination agree. Nothing is sent off the browser.
 */
export function paintCardProgress(root = document) {
  const all = readProgress();
  root.querySelectorAll("[data-concept-card]").forEach((card) => {
    const slug = card.getAttribute("data-concept-slug") || "";
    const slot = card.querySelector("[data-card-progress]");
    if (!slot) return;
    const base = (card.getAttribute("href") || "").split("#")[0];
    const rec = all[slug];
    if (!rec || !rec.stage) {
      slot.hidden = true;
      slot.textContent = "";
      if (base) card.setAttribute("href", base);
      return;
    }
    slot.hidden = false;
    if (rec.completed) {
      slot.textContent = "Completed ✓";
      card.setAttribute("href", base);
      return;
    }
    const index = Math.min(STAGES.length, Math.max(1, Number(rec.stage) || 1)) - 1;
    const role = stageRoles[index]?.role || "Notice";
    slot.textContent = `Resume · ${role}`;
    card.setAttribute("href", `${base}#${STAGES[index]}`);
  });
}

function syncFormChrome(host) {
  const group = [...host.querySelectorAll("[data-predict]")];
  if (!group.length) return;
  let index = group.findIndex((form) => !form.hidden);
  if (index < 0) index = 0;
  const form = group[index];
  const resolved = form.dataset.resolved === "correct" || form.dataset.resolved === "incorrect";
  const revealed = form.dataset.revealed === "true";
  const isLast = index === group.length - 1;
  const submit = form.querySelector('button[type="submit"]');
  const apply = form.querySelector("[data-apply]");
  const next = host.querySelector("[data-predict-next]");
  const prev = host.querySelector("[data-predict-prev]");
  const progress = host.querySelector("[data-predict-progress]");
  if (submit) {
    submit.hidden = resolved;
    submit.classList.toggle("btn-primary", !resolved);
    submit.classList.remove("is-quiet");
  }
  if (apply) {
    const showApply = resolved && !revealed;
    apply.hidden = !showApply;
    apply.classList.toggle("btn-primary", showApply);
    apply.classList.remove("is-quiet");
  }
  if (next) {
    const showNext = revealed && !isLast;
    next.hidden = !showNext;
    next.classList.toggle("btn-primary", showNext);
    if (showNext) next.classList.remove("is-quiet");
    next.textContent = "Next question";
  }
  if (prev) prev.hidden = index === 0;
  const cue = form.querySelector("[data-action-cue]");
  if (cue) {
    if (!resolved) cue.textContent = "Check your answer.";
    else if (!revealed) cue.textContent = "Show me the case.";
    else cue.textContent = "That case is on the picture.";
    cue.hidden = false;
  }
  if (progress) {
    const note = document.createElement("span");
    note.className = "sr-only";
    note.textContent = `Question ${index + 1} of ${group.length}`;
    const dots = document.createElement("span");
    dots.className = "predict-dots";
    dots.setAttribute("aria-hidden", "true");
    group.forEach((_, n) => {
      const dot = document.createElement("span");
      if (n === index) dot.className = "is-current";
      else if (n < index) dot.className = "is-done";
      dots.appendChild(dot);
    });
    progress.replaceChildren(note, dots);
  }
  const stageNext = document.querySelector("[data-stage-next]");
  if (stageNext && currentStage() === "predict") {
    const cont = revealed && isLast;
    stageNext.classList.toggle("is-continue", cont);
    stageNext.textContent = cont ? "Continue" : "Next stage";
  }
}

function refreshPredictChrome() {
  document.querySelectorAll("[data-predict-stepper]").forEach((host) => syncFormChrome(host));
  syncPrimaryAction();
}

/**
 * One rust button. Outcome: the accent is the action the learner should take.
 * On Predict that is Check, then Show me, then Next question. Continue wins
 * after the last reveal. Otherwise the instrument action (Play, Draw one)
 * wins, and the closure's Next link is rust only when it is the only action.
 */
function syncPrimaryAction() {
  const stageNext = document.querySelector("[data-stage-next]");
  const closureNext = document.querySelector("[data-next-concept]");
  const onPredict = currentStage() === "predict";
  const predictAction = onPredict
    ? [...document.querySelectorAll("[data-predict-stepper] .btn-primary")].find((el) => shown(el))
    : null;
  const instrumentAction = [...document.querySelectorAll("[data-primary] .btn-primary")].find((el) => shown(el));
  const continueBtn = stageNext?.classList.contains("is-continue") && shown(stageNext) ? stageNext : null;
  let winner = null;
  if (continueBtn) winner = continueBtn;
  else if (predictAction) winner = predictAction;
  else if (instrumentAction) winner = instrumentAction;
  else if (stageNext && shown(stageNext)) winner = stageNext;
  else if (closureNext && shown(closureNext)) winner = closureNext;
  document.querySelectorAll(".btn-primary").forEach((el) => {
    el.classList.toggle("is-quiet", shown(el) && el !== winner);
  });
}

function runSetup(form) {
  if (!form || currentStage() !== "predict") return;
  const id = form.dataset.predictId || "";
  document.documentElement.dataset.scenario = id;
  scenarios.get(id)?.setup?.();
  window.dispatchEvent(new CustomEvent("ninti:predict-setup", { detail: { id } }));
}

function runReveal(form) {
  if (!form) return;
  const id = form.dataset.predictId || "";
  scenarios.get(id)?.reveal?.();
  window.dispatchEvent(new CustomEvent("ninti:predict-reveal", { detail: { id } }));
}

/** Stage 1 discovery cue. Hidden again when `on` is false. */
export function markSuccess(on, label = "You got it") {
  document.querySelectorAll("[data-success]").forEach((el) => {
    el.hidden = !on;
    if (on) el.textContent = label;
  });
  document.querySelector("[data-plain]")?.classList.toggle("is-success", Boolean(on));
}

export function initPredict(scope = document) {
  const forms = [...scope.querySelectorAll("[data-predict]")];
  forms.forEach(bindPredictForm);
  const steppers = [...scope.querySelectorAll("[data-predict-stepper]")];
  steppers.forEach((host) => {
    const group = [...host.querySelectorAll("[data-predict]")];
    if (!group.length) return;
    let index = group.findIndex((form) => !form.hidden);
    if (index < 0) index = 0;
    const prev = host.querySelector("[data-predict-prev]");
    const next = host.querySelector("[data-predict-next]");
    const show = (nextIndex) => {
      index = Math.max(0, Math.min(group.length - 1, nextIndex));
      group.forEach((form, n) => {
        form.hidden = n !== index;
      });
      syncFormChrome(host);
      runSetup(group[index]);
      syncPrimaryAction();
    };
    prev?.addEventListener("click", () => show(index - 1));
    next?.addEventListener("click", () => show(index + 1));
    show(index);
  });
}

function mountGlosses(scope = document) {
  // Outcome: the plain word sits on the symbol it names, not in a detached row.
  scope.querySelectorAll("[data-eq-slot] .eq").forEach((eq) => {
    if (eq.closest("[data-deeper]")) return;
    eq.querySelectorAll("button.term[data-gloss]").forEach((btn) => {
      if (btn.querySelector(".gloss-chip")) return;
      const gloss = btn.dataset.gloss?.trim();
      if (!gloss) return;
      const mark = document.createElement("span");
      mark.className = "term-mark";
      while (btn.firstChild) mark.appendChild(btn.firstChild);
      btn.appendChild(mark);
      const chip = document.createElement("span");
      chip.className = "gloss-chip";
      chip.textContent = gloss;
      btn.appendChild(chip);
    });
  });
}

function gateOpen(el, index) {
  const stageName = STAGES[index];
  if (el.dataset.stages) {
    return el.dataset.stages.trim().split(/\s+/).filter(Boolean).includes(stageName);
  }
  const from = el.dataset.fromStage || el.dataset.reveal;
  if (from) {
    const need = STAGES.indexOf(from);
    return need !== -1 && index >= need;
  }
  return true;
}

function syncEquations() {
  document.querySelectorAll("[data-eq-slot]").forEach((slot) => {
    const eqs = [...slot.querySelectorAll(".eq")].filter((eq) => !eq.closest("[data-deeper]"));
    const visible = eqs.filter((eq) => !eq.hidden);
    const live = visible[visible.length - 1] || null;
    eqs.forEach((eq) => {
      const on = eq === live;
      eq.classList.toggle("is-live", on);
      if (on) eq.removeAttribute("aria-hidden");
      else eq.setAttribute("aria-hidden", "true");
    });
  });
}

function syncHoverHints() {
  document.querySelectorAll("[data-hover-hint]").forEach((chip) => {
    if (chip.dataset.dismissed === "true") chip.hidden = true;
  });
}

function initAffordances(scope = document) {
  scope.querySelectorAll("[data-primary]").forEach((host) => {
    host.classList.add("is-hinting");
    const stop = () => {
      host.classList.remove("is-hinting");
      host.querySelectorAll("[data-hint]").forEach((chip) => {
        chip.hidden = true;
      });
    };
    host.addEventListener("pointerdown", stop, { once: true });
    host.addEventListener("input", stop, { once: true });
    host.addEventListener("keydown", stop, { once: true });
  });
  const dismissHover = () => {
    scope.querySelectorAll("[data-hover-hint]").forEach((chip) => {
      chip.dataset.dismissed = "true";
      chip.hidden = true;
    });
  };
  scope.addEventListener("pointerover", (event) => {
    if (event.target.closest?.("button.term, .gloss-chip")) dismissHover();
  });
  scope.addEventListener("focusin", (event) => {
    if (event.target.closest?.("button.term, .gloss-chip")) dismissHover();
  });
}

/**
 * Keep the current idea with the picture.
 * Outcome: a stage change does not leave the takeaway or the active question
 * below the fold. The canvas stays sticky, so the picture remains while the
 * stage panel sits just under it.
 */
function scrollStageIntoView(pass = 0) {
  const panel = document.querySelector("section[data-stage]:not([hidden])");
  const narrative = panel?.closest(".narrative");
  const canvas = document.querySelector("#instrument > .canvas-frame, #instrument > .stack");
  if (!narrative || !panel) return;
  const canvasH = canvas ? canvas.getBoundingClientRect().height : 0;
  // The paper fade hangs below the sticky picture. Clear that veil, then keep
  // Check inside the viewport. Outcome: the idea and the button stay readable.
  const fade = canvas ? getComputedStyle(canvas, "::after") : null;
  const hang = fade ? Math.max(0, -Math.round(parseFloat(fade.bottom) || 0)) : 0;
  const floor = canvasH + Math.max(12, hang);
  const take = panel.querySelector(".takeaway") || narrative;
  const question = panel.querySelector("[data-predict]:not([hidden]) .row-actions");
  const sentence = [...panel.children].find(
    (el) => el.tagName === "P" && !el.classList.contains("takeaway") && !el.classList.contains("finding"),
  );
  const tail = question || sentence || take;
  const takeTop = take.getBoundingClientRect().top;
  const tailBottom = tail.getBoundingClientRect().bottom;
  const viewBottom = window.innerHeight - 12;
  const minScroll = tailBottom - viewBottom;
  const maxScroll = takeTop - floor;
  let delta = 0;
  if (takeTop < floor - 2) delta = takeTop - floor;
  else if (minScroll > 2) delta = Math.min(minScroll, Math.max(0, maxScroll));
  if (Math.abs(delta) >= 2) {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollBy({ top: delta, behavior: "auto" });
    root.style.scrollBehavior = previous;
  }
  // The fade grows as the page moves, and the predict picture can reflow.
  // Two later frames measure the settled layout. Outcome: Check is not clipped.
  if (pass < 2) requestAnimationFrame(() => scrollStageIntoView(pass + 1));
}

function showStage(id, { user, writeHash = true }) {
  if (!STAGES.includes(id)) id = STAGES[0];
  const doc = document;
  doc.documentElement.dataset.stage = id;
  const index = STAGES.indexOf(id);
  doc.querySelectorAll("[data-stage]").forEach((panel) => {
    panel.hidden = panel.dataset.stage !== id;
  });
  doc.querySelectorAll("[data-stage-tab]").forEach((tab) => {
    const on = tab.dataset.stageTab === id;
    const tabIndex = STAGES.indexOf(tab.dataset.stageTab);
    tab.setAttribute("aria-selected", on ? "true" : "false");
    tab.tabIndex = on ? 0 : -1;
    tab.classList.toggle("is-visited", tabIndex > -1 && tabIndex < index);
    let done = tab.querySelector(".stage-done");
    if (!done) {
      done = document.createElement("span");
      done.className = "sr-only stage-done";
      tab.appendChild(done);
    }
    done.textContent = tabIndex > -1 && tabIndex < index ? "Visited." : "";
  });
  doc.querySelectorAll("[data-reveal], [data-from-stage], [data-stages]").forEach((el) => {
    el.hidden = !gateOpen(el, index);
  });
  const prev = doc.querySelector("[data-stage-prev]");
  const next = doc.querySelector("[data-stage-next]");
  if (prev) prev.hidden = index === 0;
  if (next) {
    const last = index === STAGES.length - 1;
    next.hidden = last;
    next.classList.remove("is-continue");
    if (!last) next.textContent = "Next stage";
  }
  const count = doc.querySelector("[data-stage-count]");
  if (count) count.textContent = `Step ${index + 1} of ${STAGES.length}`;
  syncEquations();
  syncHoverHints();
  writeProgress(index);
  if (id === "predict") {
    refreshPredictChrome();
    runSetup(visiblePredictForm());
  } else {
    document.querySelector("[data-stage-next]")?.classList.remove("is-continue");
    syncPrimaryAction();
  }
  const hash = `#${id}`;
  if (writeHash && location.hash !== hash) history.replaceState(null, "", hash);
  window.dispatchEvent(
    new CustomEvent("ninti:stage", { detail: { id, index, user: Boolean(user) } }),
  );
  if (user) {
    const heading = doc.querySelector(`[data-stage="${id}"] .takeaway`);
    const label = heading?.textContent?.trim() || id;
    announce(`${count?.textContent || ""}. ${label}`.replace(/\s+/g, " ").trim());
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
    scrollStageIntoView();
  }
}

export function initPage() {
  const tabs = [...document.querySelectorAll("[data-stage-tab]")];
  const panels = [...document.querySelectorAll("[data-stage]")];
  if (!tabs.length || !panels.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => showStage(tab.dataset.stageTab, { user: true }));
  });
  document.querySelector("[data-stage-next]")?.addEventListener("click", () => {
    const index = STAGES.indexOf(currentStage());
    showStage(STAGES[(index + 1) % STAGES.length], { user: true });
  });
  document.querySelector("[data-stage-prev]")?.addEventListener("click", () => {
    const index = STAGES.indexOf(currentStage());
    if (index > 0) showStage(STAGES[index - 1], { user: true });
  });
  document.querySelector("[data-stage-nav]")?.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const index = STAGES.indexOf(currentStage());
    const dir = event.key === "ArrowRight" ? 1 : -1;
    const next = (index + dir + STAGES.length) % STAGES.length;
    event.preventDefault();
    showStage(STAGES[next], { user: true });
    document.querySelector(`[data-stage-tab="${STAGES[next]}"]`)?.focus();
  });
  document.querySelector("[data-replay]")?.addEventListener("click", () => {
    showStage(STAGES[0], { user: true });
  });

  initSync(document);
  initPredict(document);
  initAffordances(document);
  mountGlosses(document);
  const fromHash = location.hash.replace("#", "");
  const deepLink = STAGES.includes(fromHash);
  if (deepLink) {
    // Drop the hash until the picture is placed, so the browser does not
    // scroll the step underneath the sticky canvas. Outcome: the saved step
    // opens with its picture.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    history.replaceState(null, "", `${location.pathname}${location.search}`);
  }
  showStage(deepLink ? fromHash : STAGES[0], { user: false, writeHash: false });
  if (deepLink) {
    const place = () => scrollStageIntoView();
    const restore = () => {
      place();
      const hash = `#${fromHash}`;
      if (location.hash !== hash) history.replaceState(null, "", hash);
      requestAnimationFrame(place);
    };
    window.addEventListener("load", () => {
      place();
      setTimeout(restore, 0);
    }, { once: true });
  }
}

/**
 * Size a canvas to its CSS box and redraw on resize, stage changes, and font load.
 * draw(ctx, { w, h, dpr }) uses CSS pixels. The transform already includes dpr.
 */
export function setupCanvas(canvas, draw) {
  const ctx = canvas.getContext("2d");
  let w = 2;
  let h = 2;
  let dpr = 1;
  let framing = false;

  const render = () => {
    if (framing) return;
    framing = true;
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.max(2, rect.width);
    h = Math.max(2, rect.height);
    const bw = Math.max(2, Math.round(w * dpr));
    const bh = Math.max(2, Math.round(h * dpr));
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    const scaleX = bw / w;
    const scaleY = bh / h;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    draw(ctx, { w, h, dpr: scaleX });
    framing = false;
  };

  const observer = new ResizeObserver(() => render());
  observer.observe(canvas);
  window.addEventListener("ninti:stage", render);
  window.addEventListener("ninti:redraw", render);
  render();
  return { redraw: render };
}

/**
 * Bind a range input to its <output for="id">.
 * Returns { value, set, input }. set() notifies onInput.
 */
export function bindRange(input, { format, onInput } = {}) {
  const out = input.id ? document.querySelector(`output[for="${CSS.escape(input.id)}"]`) : null;
  const paint = () => {
    const min = Number(input.min);
    const max = Number(input.max);
    const value = Number(input.value);
    const span = max - min;
    const pct = span === 0 ? 0 : ((value - min) / span) * 100;
    input.style.setProperty("--pct", `${Math.min(100, Math.max(0, pct))}%`);
  };
  const apply = () => {
    const value = Number(input.value);
    paint();
    if (out && format) out.textContent = format(value);
    onInput?.(value);
  };
  input.addEventListener("input", apply);
  apply();
  return {
    get value() {
      return Number(input.value);
    },
    set(v) {
      input.value = String(v);
      apply();
    },
    input,
  };
}

/** dt is seconds, capped. The callback does not run while the tab is hidden. */
export function frameLoop(fn) {
  let raf = 0;
  let alive = true;
  let last = performance.now();
  const tick = (now) => {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden) fn(dt, now);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    alive = false;
    cancelAnimationFrame(raf);
  };
}

export function start(setup) {
  const run = () => {
    syncInk();
    setup();
    initPage();
    document.fonts?.ready?.then(() => {
      window.dispatchEvent(new CustomEvent("ninti:redraw"));
    });
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    run();
  }
}
