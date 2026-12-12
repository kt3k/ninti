# Harness

The harness is a design process for one concept at a time. It does not supply a page layout, and it does not supply a medium. Interactive is one option. Two concepts may look and behave nothing alike. That difference is intended.

A concept is finished when a simulated novice, who did not know the idea, can answer questions they could not answer before, and when the page clears the universal gates in `npm run verify`. Matching a previous page is not a goal.

- [Process](PROCESS.md) — analysis, divergence, build, measured selection
- [Specification](SPEC.md) — what every page owes a learner, and the retired v2 studio
- [Rubric](RUBRIC.md) — four learner-perspective judges, and structural lock-in
- [Learner protocol](LEARNER.md) — the Examiner’s bars, the Skimmer, the Reader, and the Grader
- [Playbook](PLAYBOOK.md) — which approaches worked for which kinds of concepts. Reference, not a template
- [Authoring](AUTHORING.md) — the files a concept folder contains
- [Guide](guide.html) — the short version, read in the browser

Shared code under `assets/` is an optional kit (canvas sizing, drawing, input, progress, tested math). A page may ignore it. The landing page `index.html` is the only required shared surface. It lists `assets/js/manifest.js`. Each concept page carries a link back to all explainers.

`templates/concept/` is gone. Do not recreate it.
