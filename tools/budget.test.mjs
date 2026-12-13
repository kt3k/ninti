import assert from "node:assert/strict";
import test from "node:test";
import { rate, readTrace, tokenMeans, workExercise } from "./budget.mjs";

test("bridges means bridge, and cars and lenses keep their meaning", () => {
  assert.equal(tokenMeans("bridges", "bridge"), true);
  assert.equal(tokenMeans("cars", "car"), true);
  assert.equal(tokenMeans("lenses", "lens"), true);
  assert.equal(tokenMeans("doctors", "doctor"), true);
  assert.equal(tokenMeans("factories", "factory"), true);
  assert.equal(tokenMeans("cartoon", "car"), false);
  const bridges = rate({ tag: "p", text: "Bridges and growth models use the unturned directions.", words: 8 });
  assert.equal(bridges.understood, 1);
  assert.ok(bridges.interest >= 1);
  const cars = rate({ tag: "p", text: "Cars and lenses use that slope.", words: 6 });
  assert.ok(cars.interest >= 1);
  const odds = rate({ tag: "p", text: "Odds on: 1, 0, 1/3.", words: 5 });
  assert.equal(odds.interest, 2);
  const session = rate({ tag: "h2", text: "Session 1", words: 2 });
  assert.equal(session.interest, 0);
});

test("a formal word without a gloss is not understood", () => {
  const bare = rate({ tag: "p", text: "Bayes' theorem settles it.", words: 4 });
  assert.equal(bare.understood, 0);
  const glossed = rate({ tag: "p", text: "A theorem, which is a proved rule, comes later.", words: 9 });
  assert.equal(glossed.understood, 1);
});

test("the noun mean does not gloss theorem", () => {
  const sentence = "The central limit theorem says that the mean of n samples is approximately normal.";
  const bare = rate({ tag: "p", text: sentence, words: sentence.split(/\s+/).length });
  assert.equal(bare.understood, 0);
  const glossedText = "The central limit theorem, which is a rule for averages, says the mean is approximately normal.";
  const glossed = rate({ tag: "p", text: glossedText, words: glossedText.split(/\s+/).length });
  assert.equal(glossed.understood, 1);
});

test("the learner does a share exercise", () => {
  assert.equal(workExercise("share", "2,6"), "2 of 8");
  const blocks = [
    { tag: "h1", text: "Count the flags", words: 3, top: 0, left: 0, inView: true },
    { tag: "p", text: "Divide true flags by every flag.", words: 6, top: 20, left: 0, inView: true, op: "", args: "" },
    { tag: "p", text: "Flags: 2 real and 6 false. Write the share.", words: 9, top: 40, left: 0, inView: true, op: "share", args: "2,6" },
  ];
  const trace = readTrace(blocks, "problems");
  assert.equal(trace.wall, false);
  assert.match(trace.read, /Worked: 2 of 8/);
  assert.ok(trace.trace.some((row) => row.action === "did"));
});

test("a sheet with a short first screen is not a wall", () => {
  const blocks = [
    { tag: "p", text: "Bayes theorem equals a quotient.", words: 5, top: 0, left: 0, inView: true },
    { tag: "p", text: "word ".repeat(30).trim(), words: 30, top: 900, left: 0, inView: false },
  ];
  const trace = readTrace(blocks, "sheet");
  assert.equal(trace.wall, false);
  assert.match(trace.read, /quotient/);
});

test("a sheet that is a mass of text is refused", () => {
  const blocks = [
    { tag: "p", text: "word ".repeat(50).trim(), words: 50, top: 0, left: 0, inView: true },
    { tag: "p", text: "word ".repeat(40).trim(), words: 40, top: 800, left: 0, inView: false },
  ];
  const trace = readTrace(blocks, "sheet");
  assert.equal(trace.wall, true);
  assert.equal(trace.read, "");
});

test("a series opens the next part only when the first part earned its budget", () => {
  const dull = [
    { tag: "p", text: "This opening is dull and teaches nothing useful at all today.", words: 11, top: 0, left: 0, inView: true, part: "1" },
    { tag: "p", text: "The second session holds the procedure: divide, then stop.", words: 9, top: 900, left: 0, inView: false, part: "2" },
  ];
  const stopped = readTrace(dull, "series");
  assert.equal(stopped.wall, false);
  assert.doesNotMatch(stopped.read, /second session/);
  const lively = [
    { tag: "h1", text: "Heat would not fit", words: 4, top: 0, left: 0, inView: true, part: "1" },
    { tag: "p", text: "Heat in 1 bar needed more than one formula.", words: 9, top: 30, left: 0, inView: true, part: "1" },
    { tag: "p", text: "Session two names the sound and the picture.", words: 8, top: 900, left: 0, inView: false, part: "2" },
  ];
  const continued = readTrace(lively, "series");
  assert.match(continued.read, /Session two/);
});
