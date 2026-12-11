/**
 * Low-attention reading model. The arithmetic is the one in harness/LEARNER.md.
 * Input is the blocks array from tools/learner-capture.mjs.
 * Ratings judge meaning. "Bridges" is a bridge. The singular spelling is not required.
 */

export const WALL_BLOCK_WORDS = 40;
export const WALL_VIEWPORT_WORDS = 80;
export const BUDGET_START = 36;
export const GAIN_PER_INTEREST = 12;
export const CONFUSION_PENALTY = 8;

const PROSE = new Set(["p", "h1", "h2", "h3", "li", "figcaption"]);

/** Each group is one meaning. Any inflection of any word in the group counts. */
const USE_MEANINGS = [
  ["doctor", "physician", "clinic"],
  ["disease", "illness", "sickness"],
  ["spam", "mailbox"],
  ["heat", "temperature"],
  ["sound", "music"],
  ["picture", "image", "photo"],
  ["bridge"],
  ["speed", "speedometer"],
  ["poll", "census", "survey"],
  ["factory", "workshop"],
  ["filter"],
  ["lens", "magnifier"],
  ["car", "carriage", "driver"],
  ["population"],
  ["tone", "hum"],
  ["signal"],
  ["map"],
];

const PROCEDURE_MEANINGS = [
  ["divide", "division"],
  ["add", "sum"],
  ["count"],
  ["average"],
  ["multiply"],
  ["subtract", "minus"],
  ["rise"],
  ["factor"],
  ["speed"],
];

const CONTRAST = ["not", "only", "instead", "still", "wrong", "zero", "never"];
const FORMAL = ["eigen", "posterior", "harmonic", "theorem", "coefficient"];
const GLOSS = ["means", "mean", "called"];

export function isChrome(text) {
  return /^(all explainers|skip to content)$/i.test(text.trim());
}

function tokens(text) {
  return text.toLowerCase().match(/[a-z0-9']+/g) || [];
}

/** True when the token is the root or an ordinary inflection of it. */
export function tokenMeans(token, root) {
  const forms = new Set([
    root,
    `${root}s`,
    `${root}es`,
    `${root}ed`,
    `${root}ing`,
    `${root}'s`,
  ]);
  if (root.endsWith("y") && root.length > 2 && !/[aeiou]y$/.test(root)) {
    forms.add(`${root.slice(0, -1)}ies`);
  }
  if (root.endsWith("e")) {
    forms.add(`${root.slice(0, -1)}ing`);
    forms.add(`${root.slice(0, -1)}ed`);
  }
  if (/(?:s|x|z|sh|ch)$/.test(root)) forms.add(`${root}es`);
  return forms.has(token);
}

function meansAny(text, groups) {
  const words = tokens(text);
  return groups.some((group) => group.some((root) => words.some((word) => tokenMeans(word, root))));
}

function glossed(text) {
  const lower = text.toLowerCase();
  if (/\b(is a|is an|which is|which are)\b/.test(lower)) return true;
  return tokens(lower).some((word) => GLOSS.some((root) => tokenMeans(word, root)));
}

export function rate(block) {
  const text = block.text;
  const words = block.words;
  const prose = PROSE.has(block.tag);
  const control = block.tag === "button" || block.tag === "label";
  let understood = words <= 32 ? 1 : 0;
  if (meansAny(text, [FORMAL]) && !glossed(text)) understood = 0;
  let interest = 0;
  const useful = meansAny(text, USE_MEANINGS);
  const procedure = meansAny(text, PROCEDURE_MEANINGS);
  const contrast = meansAny(text, [CONTRAST]);
  const hasDigit = /\d/.test(text);
  const numberCount = (text.match(/\d+(?:\/\d+)?/g) || []).length;
  const quantified = hasDigit && (useful || procedure) && prose && words <= 18;
  const several = numberCount >= 2 && prose && words <= 18;
  if ((hasDigit && contrast) || quantified || several) {
    interest = 2;
  } else if (useful || procedure || (control && words <= 8) || (block.tag === "h1" && words <= 14)) {
    interest = 1;
  }
  return { understood, interest };
}

export function workExercise(op, args) {
  const nums = String(args || "").split(",").map((part) => Number(part.trim())).filter((n) => Number.isFinite(n));
  if (op === "share" && nums.length >= 2) return `${nums[0]} of ${nums[0] + nums[1]}`;
  if (op === "subtract" && nums.length >= 2) return String(nums[0] - nums[1]);
  if (op === "average" && nums.length >= 1) {
    const sum = nums.reduce((total, n) => total + n, 0);
    return `the average is ${sum / nums.length}`;
  }
  if (op === "factor" && nums.length >= 2 && nums[1] !== 0) return `factor ${nums[0] / nums[1]}`;
  if (op === "fourier" && nums.length >= 1) {
    const speed = nums[0];
    return speed % 2 === 0 ? `speed ${speed} stays off` : `1/${speed}`;
  }
  return "";
}

function proseOf(blocks) {
  return blocks.filter((block) => PROSE.has(block.tag) && !isChrome(block.text));
}

export function proseWall(blocks) {
  const visible = proseOf(blocks).filter((block) => block.inView);
  const words = visible.reduce((sum, block) => sum + block.words, 0);
  const long = visible.find((block) => block.words > WALL_BLOCK_WORDS);
  return {
    wall: words > WALL_VIEWPORT_WORDS || Boolean(long),
    words,
    longest: long ? long.words : 0,
  };
}

function wallReport(words, longest) {
  return {
    wall: true,
    wallWords: words,
    longest,
    budget: 0,
    trace: [{
      text: "(opening)",
      words,
      understood: 0,
      interest: 0,
      budget: 0,
      action: "left",
      reason: longest > WALL_BLOCK_WORDS ? `a block of ${longest} words` : `${words} words in view`,
    }],
    read: "",
  };
}

function consume(ordered, budgetStart) {
  let budget = budgetStart;
  const trace = [];
  const read = [];
  let stopped = false;
  for (const block of ordered) {
    if (block.words > budget) {
      trace.push({
        text: block.text,
        words: block.words,
        understood: 0,
        interest: 0,
        budget,
        action: "stopped",
        reason: `${block.words} words exceeds budget ${budget}`,
      });
      stopped = true;
      break;
    }
    const { understood, interest } = rate(block);
    budget -= block.words;
    if (understood === 1 && interest >= 1) budget += GAIN_PER_INTEREST * interest;
    else if (understood === 0) budget = Math.max(0, budget - CONFUSION_PENALTY);
    trace.push({
      text: block.text,
      words: block.words,
      understood,
      interest,
      budget,
      action: "read",
      part: block.part || "",
    });
    read.push(block.text);
    if (!block.op) continue;
    const result = workExercise(block.op, block.args);
    if (!result) continue;
    const worked = `Worked: ${result}`;
    const workedWords = worked.split(/\s+/).filter(Boolean).length;
    if (workedWords > budget) {
      trace.push({
        text: worked,
        words: workedWords,
        understood: 0,
        interest: 0,
        budget,
        action: "stopped",
        reason: "no budget left to do the exercise",
      });
      stopped = true;
      break;
    }
    budget = budget - workedWords + GAIN_PER_INTEREST * 2;
    trace.push({
      text: worked,
      words: workedWords,
      understood: 1,
      interest: 2,
      budget,
      action: "did",
      part: block.part || "",
    });
    read.push(worked);
  }
  return { budget, trace, read, stopped };
}

function byReadingOrder(blocks) {
  return [...blocks].filter((block) => !isChrome(block.text)).sort((a, b) => a.top - b.top || a.left - b.left);
}

function readLinear(blocks, wallBlocks) {
  const wall = proseWall(wallBlocks || blocks);
  if (wall.wall) return wallReport(wall.words, wall.longest);
  const { budget, trace, read } = consume(byReadingOrder(blocks), BUDGET_START);
  return { wall: false, wallWords: wall.words, longest: wall.longest, budget, trace, read: read.join("\n") };
}

function partWall(blocks) {
  const prose = proseOf(blocks);
  const words = prose.reduce((sum, block) => sum + block.words, 0);
  const long = prose.find((block) => block.words > WALL_BLOCK_WORDS);
  return { wall: words > WALL_VIEWPORT_WORDS || Boolean(long), words, longest: long ? long.words : 0 };
}

function readSeries(blocks) {
  const ordered = byReadingOrder(blocks);
  const part1 = ordered.filter((block) => !block.part || block.part === "1");
  const opening = proseWall(part1);
  if (opening.wall) return wallReport(opening.words, opening.longest);
  const first = consume(part1, BUDGET_START);
  const trace = [...first.trace];
  const read = [...first.read];
  let budget = first.budget;
  if (!first.stopped && budget >= BUDGET_START) {
    const later = [...new Set(ordered.map((block) => block.part).filter((part) => part && part !== "1"))];
    for (const part of later) {
      const session = ordered.filter((block) => block.part === part);
      const gate = partWall(session);
      if (gate.wall) {
        trace.push({
          text: `(part ${part})`,
          words: gate.words,
          understood: 0,
          interest: 0,
          budget,
          action: "left",
          reason: gate.longest > WALL_BLOCK_WORDS ? `part ${part} has a block of ${gate.longest} words` : `part ${part} is ${gate.words} words`,
        });
        break;
      }
      const next = consume(session, budget);
      trace.push(...next.trace);
      read.push(...next.read);
      budget = next.budget;
      if (next.stopped || budget < BUDGET_START) break;
    }
  }
  return { wall: false, wallWords: opening.words, longest: opening.longest, budget, trace, read: read.join("\n") };
}

function readSheet(blocks) {
  const ordered = byReadingOrder(blocks);
  const gate = partWall(ordered);
  if (gate.wall) return wallReport(gate.words, gate.longest);
  const { budget, trace, read } = consume(ordered, BUDGET_START);
  return { wall: false, wallWords: gate.words, longest: gate.longest, budget, trace, read: read.join("\n") };
}

/**
 * medium is essay, story, dialogue, problems, series, sheet, or interactive.
 * Missing medium is interactive: the first viewport is the first screen.
 */
export function readTrace(blocks, medium = "interactive") {
  if (medium === "series") return readSeries(blocks);
  if (medium === "sheet") return readSheet(blocks);
  return readLinear(blocks);
}

/** Full text for the diligent reader, including exercise work. */
export function diligentRead(blocks) {
  const lines = [];
  for (const block of byReadingOrder(blocks)) {
    lines.push(block.text);
    if (!block.op) continue;
    const result = workExercise(block.op, block.args);
    if (result) lines.push(`Worked: ${result}`);
  }
  return lines.join("\n");
}
