# Harness

The files in this directory are the contract for a Ninti page, and the process for changing that contract. Learner-facing pages are generated from the template and the shared assets. They are not edited as one-off layouts.

- [Guide](guide.html) — the short version, meant to be read in the browser
- [Specification](SPEC.md) — the cognitive contract and the page anatomy
- [Rubric](RUBRIC.md) — what “done” means, including the rows a checker cannot see
- [Authoring](AUTHORING.md) — the order of work for a new concept
- [Process](PROCESS.md) — the five-lens loop for improving the harness

`PROCESS.md` is the development harness. A review looks at the rendered pages, writes the lesson into the shared files, regenerates every public page, and leaves the lesson in `npm run verify`. Lens 1 inspects the first screen at 1280×720, 1024×600, and 390×844, and it passes only when all three sizes pass. A subtraction review follows a full five-lens cycle. A clean-slate round may replace the shell when a new architecture beats the current one on the outcomes in that file. Outcome checks stay. Mechanism checks are marked as the current generation.

Shared presentation and behavior live in `assets/`. The copyable page lives in `templates/concept/`. The checker, the math tests, and the browser smoke test live in `tools/`.
