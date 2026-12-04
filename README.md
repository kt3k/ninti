# Ninti

Interactive explainers for mathematical ideas, built the way understanding actually arrives: a picture you can change, then a name for what you just saw.

Ninti is two things in one static site.

- A **harness** for authoring those pages: cognitive specification, rubric, template, shared design system, stage runtime, and automated checks.
- Five **concept pages** that use the harness: Bayes’ theorem, Fourier series, eigenvectors, the derivative and the fundamental theorem, and the central limit theorem.

Everything in the repository is in English.

## Read the pages

No install is required to read the site. From the repository root:

```bash
node tools/serve.mjs
```

Open `http://127.0.0.1:4173/`. The landing page links every explainer. The same files work on GitHub Pages because asset paths are relative.

## The five explainers

| Page | Idea |
| --- | --- |
| [When a yes is still probably no](concepts/bayes/) | Bayes as a natural-frequency grid of 100 people, then the same grid as a spam filter |
| [Averages forget the shape you started with](concepts/central-limit/) | The central limit theorem, sampled from a population you can repaint |
| [Steepness, and the area that brings you back](concepts/derivative/) | Local linearity, then the fundamental theorem as signed area |
| [Arrows a transform will not turn](concepts/eigenvectors/) | Eigenvectors of a 2×2 matrix, including a turn that has none |
| [Circles that add up to a wave](concepts/fourier/) | Fourier series as summed circles, with a spectrum you can drag |

## The harness

- [Guide](harness/guide.html) — the short version, meant to be read in the browser
- [Specification](harness/SPEC.md) — the cognitive contract and the page anatomy
- [Rubric](harness/RUBRIC.md) — what “done” means, including the rows a checker cannot see
- [Authoring](harness/AUTHORING.md) — the order of work for a new concept
- [Process](harness/PROCESS.md) — the four-lens loop for changing the harness. Lens 1 reviews interaction friction and jargon on PC (1280×720 and 1024×600) and mobile (390×844)
- [Harness index](harness/README.md) — where those files sit
- [Template](templates/concept/) — copy this folder to `concepts/<id>/`
- `assets/css/ninti.css` — paper, ink, type, stages, equations, controls
- `assets/js/manifest.js` — the five concepts: order, domain, level, next, and related
- `assets/js/ninti.js` — stages, linked terms, predictions, canvas sizing, sliders, and browser-only progress
- `assets/js/math.js` — pure functions shared with the tests

A concept page is a canvas-first studio. The picture and its control lead. Six stages (`hook`, `intuition`, `bridge`, `formal`, `predict`, `transfer`) follow as one row of steps and one idea at a time. The hook has no equation. The equation lives once, under the control. Symbols highlight the part of the figure they name. Predictions arrive one at a time, and a guess is locked in before the revealing case is shown.

## Verify

```bash
npm install
npm run verify
```

`verify` runs three things:

- `npm run check` — structure, accessibility floor, and harness rules in `tools/check.mjs`
- `npm test` — mathematical cases in `tools/math.test.mjs`
- `npm run smoke` — headless Chrome loads every public page, rejects console errors, uses the stage, slider, and prediction controls, and checks the layout contract at 1280×720, 1024×600, and 390×844

Chrome needs to be installed for the smoke test. The unit tests and the structural check need only Node 20 or newer.

## Deploy

Pushes to `main` publish the site through GitHub Actions. The workflow is `.github/workflows/pages.yml`, and it can also be run by hand from the Actions tab.

Ninti has no compile step. The job copies the public files — `index.html`, `assets/`, `concepts/`, `harness/`, `templates/`, and `LICENSE` — into a staging directory, adds `.nojekyll`, and deploys that directory. Relative paths are unchanged, so the pages work at a domain root and under a project path such as `https://kt3k.github.io/ninti/`. Development files stay in the repository only: `tools/`, the tests, `package.json`, and `node_modules`.

The first time, set Pages to build from GitHub Actions under Settings → Pages → Build and deployment → Source.

## Fonts

Fraunces, Source Sans 3, and JetBrains Mono are shipped as Latin subset WOFF2 files under `assets/fonts/`. Each family is used under the SIL Open Font License. The license texts sit next to the files.

## License

MIT, for the code and the writing. See `LICENSE`. The fonts remain under the SIL Open Font License.
