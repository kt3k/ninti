import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { hasMainVerb } from "./definition.mjs";

test("a which-clause with no main clause is not a definition sentence", () => {
  const fragment = "The central limit theorem, which is a sample mean near a bell of spread sigma divided by the square root of n.";
  assert.equal(hasMainVerb(fragment), false);
});

test("the five live definitions are complete sentences", () => {
  const pages = [
    ["concepts/bayes/index.html", /Bayes' theorem, which is P\(H given E\) equals/],
    ["concepts/fourier/index.html", /The Fourier transform, which is the integral/],
    ["concepts/eigenvectors/index.html", /An eigenvector, which is a nonzero v/],
    ["concepts/derivative/index.html", /The derivative, which is the limit/],
    ["concepts/central-limit/index.html", /The central limit theorem says that/],
  ];
  for (const [file, pattern] of pages) {
    const html = fs.readFileSync(file, "utf8");
    const blocks = [...html.matchAll(/<(p|h1|li|figcaption)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
      .map((match) => match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    const sentence = blocks.find((text) => pattern.test(text));
    assert.ok(sentence, `missing definition in ${file}`);
    assert.equal(hasMainVerb(sentence), true, sentence);
  }
});
