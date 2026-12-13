import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { hasMainVerb, statesPurpose } from "./definition.mjs";

test("a which-clause with no main clause is not a definition sentence", () => {
  const fragment = "The central limit theorem, which is a sample mean near a bell of spread sigma divided by the square root of n.";
  assert.equal(hasMainVerb(fragment), false);
});

test("a formula with no plain result is not a definition", () => {
  assert.equal(statesPurpose("Bayes' theorem, which is P(H given E) equals P(E given H) times P(H) divided by P(E), turns evidence into the cause."), false);
  assert.equal(statesPurpose("The Fourier transform, which is the integral of f(t) times e to the -i omega t, returns F(omega)."), false);
  assert.equal(statesPurpose("The derivative, which is the limit as h goes to 0 of the rise divided by h, is f prime of a."), false);
  assert.equal(statesPurpose("Bayes' theorem, which is how likely the cause is given the evidence, equals the quotient."), false);
});

test("a plain result in the main clause is a definition", () => {
  assert.equal(statesPurpose("Bayes' theorem, which is P(H given E) equals P(E given H) times P(H) divided by P(E), is how likely the cause is given the evidence."), true);
  assert.equal(statesPurpose("The Fourier transform, which is the integral of f(t) times e to the -i omega t, returns F(omega), how much of each frequency the signal contains."), true);
  assert.equal(statesPurpose("An eigenvector, which is a nonzero v with A v equals lambda v, is only scaled."), true);
  assert.equal(statesPurpose("The derivative, which is the limit as h goes to 0 of the rise divided by h, is the slope at that one point."), true);
  assert.equal(statesPurpose("The central limit theorem says that the mean of n independent samples is approximately normal with spread sigma divided by the square root of n."), true);
});

test("the five live definitions are complete sentences", () => {
  const pages = [
    ["concepts/bayes/index.html", /is how likely the cause is given the evidence/],
    ["concepts/fourier/index.html", /how much of each frequency the signal contains/],
    ["concepts/eigenvectors/index.html", /is a direction the matrix only scales/],
    ["concepts/derivative/index.html", /is the slope at that one point/],
    ["concepts/central-limit/index.html", /is approximately normal with mean mu/],
  ];
  for (const [file, pattern] of pages) {
    const html = fs.readFileSync(file, "utf8");
    const blocks = [...html.matchAll(/<(p|h1|li|figcaption)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
      .map((match) => match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    const sentence = blocks.find((text) => pattern.test(text));
    assert.ok(sentence, `missing definition in ${file}`);
    assert.equal(hasMainVerb(sentence), true, sentence);
    assert.equal(statesPurpose(sentence), true, sentence);
  }
});
