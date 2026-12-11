import assert from "node:assert/strict";
import test from "node:test";
import { workflowProblems } from "./stage.mjs";

test("the pages workflow may not name a concept script", () => {
  const bad = "run: node tools/stage.mjs\n          test -f _site/concepts/bayes/main.js\n";
  const problems = workflowProblems(bad);
  assert.ok(problems.some((problem) => problem.includes("bayes/main.js")));
  const good = "run: node tools/stage.mjs\n";
  assert.deepEqual(workflowProblems(good), []);
});

test("a workflow that does not call the stager is rejected", () => {
  const problems = workflowProblems("run: cp -a concepts _site && test -f _site/index.html\n");
  assert.ok(problems.some((problem) => problem.includes("tools/stage.mjs")));
});
