# Ninti

Interactive explainers for mathematical ideas. Each page is designed from zero for its own concept. The pages are not supposed to share a layout.

Ninti is two things in one static site.

- A **harness**: a design process, an assessment protocol, and a short list of universal gates. It is not a template.
- Five **concept pages**. Bayes' theorem has been through that process. Fourier series, eigenvectors, the derivative, and the central limit theorem are legacy (pre-zero-base). They still load. They are waiting to be redesigned one at a time.

Everything in the repository is in English.

## Read the pages

No install is required to read the site. From the repository root:

```bash
node tools/serve.mjs
```

Open `http://127.0.0.1:4173/`. The landing page lists every explainer from `assets/js/manifest.js`. The same files work on GitHub Pages because asset paths are relative.

## The five explainers

| Page | Idea | Status |
| --- | --- | --- |
| [When a yes is still probably no](concepts/bayes/) | A yes is the real flags out of every flag | Designed from zero |
| [Averages forget the shape you started with](concepts/central-limit/) | The central limit theorem | Legacy (pre-zero-base) |
| [Steepness, and the area that brings you back](concepts/derivative/) | The derivative and the fundamental theorem | Legacy (pre-zero-base) |
| [Arrows a transform will not turn](concepts/eigenvectors/) | Eigenvectors of a 2×2 matrix | Legacy (pre-zero-base) |
| [Circles that add up to a wave](concepts/fourier/) | Fourier series as summed circles | Legacy (pre-zero-base) |

The Bayes candidates that were measured, including the ones that lost, stay in `concepts/bayes/candidates/`.

## The harness

- [Guide](harness/guide.html) — the short version, in the browser
- [Process](harness/PROCESS.md) — analysis, divergence, build, measured selection
- [Specification](harness/SPEC.md) — the cognitive contract, the universal gates, and the retired v2 studio
- [Rubric](harness/RUBRIC.md) — four learner-perspective judges, and structural lock-in
- [Learner protocol](harness/LEARNER.md) — the simulated novice, the prompts, and the scoring
- [Playbook](harness/PLAYBOOK.md) — what worked for which kinds of ideas. Reference, not a template
- [Authoring](harness/AUTHORING.md) — the files a concept folder contains

`templates/concept/` has been removed. `assets/js/kit.js` is an optional set of helpers (canvas sizing, sliders, progress). A page may ignore it. `assets/css/ninti.css` styles the landing page, the guide, and the legacy studio. A new concept page brings its own presentation. The only required shared control on a concept page is a link back to all explainers.

## Verify

```bash
npm install
npm run verify
```

`verify` runs three things:

- `npm run check` — English, links, the document skeleton, the manifest, and the assessment files
- `npm test` — mathematical cases in `tools/math.test.mjs`
- `npm run smoke` — headless Chrome loads every public page at 1280×720, 1024×600, and 390×844, with an empty console, no horizontal overflow, phone targets at least 44px, and contrast and type-size floors

The learner comparison is not part of `verify`. Run `node tools/learner-capture.mjs` and follow `harness/LEARNER.md`. Chrome needs to be installed for the smoke test and the capture. The unit tests and the structural check need only Node 20 or newer.

## Deploy

Pushes to `main` publish the site through GitHub Actions. The workflow is `.github/workflows/pages.yml`, and it can also be run by hand from the Actions tab.

Ninti has no compile step. The job copies the public files — `index.html`, `assets/`, `concepts/`, `harness/`, and `LICENSE` — into a staging directory, adds `.nojekyll`, and deploys that directory. Relative paths are unchanged, so the pages work at a domain root and under a project path such as `https://kt3k.github.io/ninti/`. Development files stay in the repository only: `tools/`, the tests, `package.json`, and `node_modules`.

The first time, set Pages to build from GitHub Actions under Settings → Pages → Build and deployment → Source.

## Fonts

Fraunces, Source Sans 3, and JetBrains Mono are shipped as Latin subset WOFF2 files under `assets/fonts/`. Each family is used under the SIL Open Font License. The license texts sit next to the files.

## License

MIT, for the code and the writing. See `LICENSE`. The fonts remain under the SIL Open Font License.
