/**
 * Low-attention reading model. The arithmetic is the one in harness/LEARNER.md.
 * Input is the blocks array from tools/learner-capture.mjs.
 */

export const WALL_BLOCK_WORDS = 40;
export const WALL_VIEWPORT_WORDS = 80;
export const BUDGET_START = 36;
export const GAIN_PER_INTEREST = 12;
export const CONFUSION_PENALTY = 8;

const PROSE = new Set(["p", "h1", "h2", "h3", "li", "figcaption"]);

export function isChrome(text) {
  return /^(all explainers|skip to content)$/i.test(text.trim());
}

export function rate(block) {
  const text = block.text.toLowerCase();
  const words = block.words;
  const prose = PROSE.has(block.tag);
  const control = block.tag === "button" || block.tag === "label";
  let understood = words <= 32 ? 1 : 0;
  const formal = /\b(eigen|posterior|harmonic|theorem|coefficient)\b/.test(text);
  const glossed = /\b(means|is a|called|which is)\b/.test(text);
  if (formal && !glossed) understood = 0;
  let interest = 0;
  const useful = /\b(doctor|disease|spam|heat|sound|image|picture|music|map|bridge|speed|poll|factory|filter|lens|car|population|tone|signal)\b/.test(text);
  const procedure = /\b(divide|add|count|average|multiply|subtract|rise|factor|speed)\b/.test(text);
  if ((/\d/.test(block.text) && prose && words <= 18) || (/\d/.test(block.text) && /\b(not|only|instead|still|wrong|zero|never)\b/.test(text))) {
    interest = 2;
  } else if (useful || procedure || (control && words <= 8) || (block.tag === "h1" && words <= 14)) {
    interest = 1;
  }
  return { understood, interest };
}

export function proseWall(blocks) {
  const visible = blocks.filter((block) => block.inView && PROSE.has(block.tag) && !isChrome(block.text));
  const words = visible.reduce((sum, block) => sum + block.words, 0);
  const long = visible.find((block) => block.words > WALL_BLOCK_WORDS);
  return {
    wall: words > WALL_VIEWPORT_WORDS || Boolean(long),
    words,
    longest: long ? long.words : 0,
  };
}

/** Returns the trace and the text the learner actually read. */
export function readTrace(blocks) {
  const wall = proseWall(blocks);
  if (wall.wall) {
    return {
      wall: true,
      wallWords: wall.words,
      longest: wall.longest,
      budget: 0,
      trace: [{
        text: "(opening)",
        words: wall.words,
        understood: 0,
        interest: 0,
        budget: 0,
        action: "left",
        reason: wall.longest > WALL_BLOCK_WORDS
          ? `a block of ${wall.longest} words`
          : `${wall.words} words in view`,
      }],
      read: "",
    };
  }
  const ordered = [...blocks].filter((block) => !isChrome(block.text)).sort((a, b) => a.top - b.top || a.left - b.left);
  let budget = BUDGET_START;
  const trace = [];
  const read = [];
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
    });
    read.push(block.text);
  }
  return { wall: false, wallWords: wall.words, longest: wall.longest, budget, trace, read: read.join("\n") };
}
