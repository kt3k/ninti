# Harness

The files in this directory are the contract for a Ninti page, and the process for changing that contract. Learner-facing pages are generated from the template and the shared assets. They are not edited as one-off layouts.

- [Guide](guide.html) — the short version, meant to be read in the browser
- [Specification](SPEC.md) — the cognitive contract and the page anatomy
- [Rubric](RUBRIC.md) — what “done” means, including the rows a checker cannot see
- [Authoring](AUTHORING.md) — the order of work for a new concept
- [Process](PROCESS.md) — the four-lens loop for improving the harness

`PROCESS.md` is the development harness. A review looks at the rendered pages, writes the lesson into the shared files, regenerates every public page, and leaves the lesson in `npm run verify`. Lens 1 inspects PC (1280×720 and 1024×600) and mobile (390×844), and it passes only when both sub-checklists pass at all three sizes. The current shell is the v2 canvas-first studio, promoted by a clean-slate round after the original five passes in pull requests #3 through #7. Those passes are now a four-lens cycle: pull requests #3 and #4 are Lens 1. Outcome checks stay. Mechanism checks are marked as that generation.

Shared presentation and behavior live in `assets/`. The copyable page lives in `templates/concept/`. The checker, the math tests, and the browser smoke test live in `tools/`.
