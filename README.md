# Ninti

Ninti teaches one mathematical idea at a time to someone who does not know it. The goal is that they acquire the idea. The medium is chosen for that concept: a prose essay, a story, a dialogue, problems to do on paper, a series, a printable sheet, an interactive page, or another format this site can keep. Interactive is one option. It is not the house style, and the pages are not supposed to share a layout.

Ninti is two things in one static site. The site is static so a result can be filed and reopened. That is an archive, not a preference for one medium.

- A **harness**: a design process with named roles, an assessment protocol, and a short list of universal gates. The Examiner writes the pass bars from the concept name alone, before any page exists, in a directory the Designer does not read. The Auditor rejects a lenient bar. The Designer builds pages from a separate analysis. The Skimmer and the Reader are the newcomers. The Grader is the first role that reads both the exam and the pages. The Gatekeeper is `npm run verify`. The harness does not prescribe a medium.
- Five **concepts**, each designed from zero for its own idea, in the medium that won its comparison.

Everything in the repository is in English.

## Read the pages

No install is required to read the site. From the repository root:

```bash
node tools/serve.mjs
```

Open `http://127.0.0.1:4173/`. The landing page lists every explainer from `assets/js/manifest.js`. The same files work on GitHub Pages because asset paths are relative.

## The five concepts

| Page | Idea | Medium |
| --- | --- | --- |
| [When a yes is still probably no](concepts/bayes/) | A yes is the real flags out of every flag | Essay on the posterior |
| [Averages forget the shape you started with](concepts/central-limit/) | The central limit theorem | Essay on the spread of the mean |
| [Steepness, and the area that brings you back](concepts/derivative/) | The derivative and the fundamental theorem | Essay on the limit |
| [Arrows a transform will not turn](concepts/eigenvectors/) | Eigenvectors of a 2×2 matrix | Essay on the characteristic equation |
| [A signal is a stack of pure tones](concepts/fourier/) | The Fourier transform | Essay on the integral transform |

Every concept keeps the candidates that were measured, including the ones that lost, under `concepts/<slug>/candidates/`.

## The harness

- [Guide](harness/guide.html) — the short version, in the browser
- [Process](harness/PROCESS.md) — analysis, divergence, build, measured selection
- [Specification](harness/SPEC.md) — the cognitive contract, the universal gates, and the retired v2 studio
- [Rubric](harness/RUBRIC.md) — four learner-perspective judges, and structural lock-in
- [Learner protocol](harness/LEARNER.md) — the simulated novice, the reading budget, and the four gates. The same grader reads every medium
- [Playbook](harness/PLAYBOOK.md) — what worked for which kinds of ideas. Reference, not a template
- [Authoring](harness/AUTHORING.md) — the files a concept folder contains

`templates/concept/` has been removed. `assets/js/kit.js` is an optional set of helpers (canvas sizing, sliders, progress). A page may ignore it. An essay never needs it. `assets/css/ninti.css` styles the landing page, the guide, and the legacy studio. A new concept brings its own presentation. The only required shared control on a concept page is a link back to all explainers.

## Verify

```bash
npm install
npm run verify
```

`verify` runs three things:

- `npm run check` — English, links, the document skeleton, the manifest, the assessment files, and a non-interactive candidate for every redesigned concept
- `node tools/stage.mjs --check` — the same public copy GitHub Pages publishes: the landing page, the shared assets that exist, each live concept page (including a series part filed beside it), the harness docs, `.nojekyll`, and no development files. It does not require a concept to have a script
- `npm test` — mathematical cases in `tools/math.test.mjs`
- `npm run smoke` — headless Chrome loads every public page at 1280×720, 1024×600, and 390×844, with an empty console, no horizontal overflow, phone targets at least 44px, and contrast and type-size floors

The learner comparison is not part of `verify`. Run `node tools/learner-capture.mjs` and follow `harness/LEARNER.md`. Chrome needs to be installed for the smoke test and the capture. The unit tests and the structural check need only Node 20 or newer.

## Deploy

Pushes to `main` publish the site through GitHub Actions. The workflow is `.github/workflows/pages.yml`, and it can also be run by hand from the Actions tab.

Ninti has no compile step. The job runs `node tools/stage.mjs`, which copies the public files — `index.html`, `assets/`, `concepts/`, `harness/`, and `LICENSE` — into a staging directory, adds `.nojekyll`, and checks that copy. Relative paths are unchanged, so the pages work at a domain root and under a project path such as `https://kt3k.github.io/ninti/`. Development files stay in the repository only: `tools/`, the tests, `package.json`, and `node_modules`. `npm run verify` runs the same check, so a missing public file fails before Pages does.

The first time, set Pages to build from GitHub Actions under Settings → Pages → Build and deployment → Source.

## Fonts

Fraunces, Source Sans 3, and JetBrains Mono are shipped as Latin subset WOFF2 files under `assets/fonts/`. Each family is used under the SIL Open Font License. The license texts sit next to the files.

## License

MIT, for the code and the writing. See `LICENSE`. The fonts remain under the SIL Open Font License.
