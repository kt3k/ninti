# Design process

Ninti teaches one mathematical idea at a time to someone who does not already know it. The purpose of a page is to convey that idea. The optimal way to convey it is designed from zero for each concept. A page that looks unlike the previous one is a success, not a defect.

The harness prescribes this process. It does not prescribe a layout, a stage count, a widget, or a visual system.

Language of the repository is English. Analysis, prompts, pages, and commit messages stay in English.

## What was retired

Generation v2, the canvas-first studio, is retired. It is not the default, not the template, and not the thing a review is trying to protect. The retired rules include:

- A fixed path of six stages (`hook`, `intuition`, `bridge`, `formal`, `predict`, `transfer`)
- One sticky canvas, one column, and a single instrument that every stage shares
- Shared concept-page markup (`data-stage`, `data-primary`, `data-eq-slot`, `data-predict-stepper`, and the rest of that vocabulary)
- A required concept stylesheet that sets the column, the stage rail, and the chrome
- `templates/concept/` as the file a new concept is copied from
- Any checker assertion whose selector only makes sense for that studio

Those rules were a hypothesis about how to teach. The hypothesis is no longer binding. The four older concept pages (Fourier, eigenvectors, the derivative, the central limit theorem) still use that studio. They are marked legacy (pre-zero-base) in `assets/js/manifest.js` and on the landing page. They stay up until each one is redesigned with this process. They are not the model for the next page.

`SPEC.md` states the retirement in full. `RUBRIC.md` says how a review judges a new design without turning the old shell into a defect list.

## One concept

Run the steps in order. Do not skip divergence because a previous page scored well. `PLAYBOOK.md` is a hint about kinds of ideas. It is not permission to reuse a layout.

### 1. Concept analysis

Write this before any layout. It goes in `concepts/<slug>/DESIGN.md` and it is the source of the assessment.

- The essential idea, in one ordinary sentence, including the hypotheses a careful statement needs.
- What a complete novice does not have: words, distinctions, or a picture.
- The misconceptions that feel obvious and are wrong.
- What "understood" looks like: what the novice can explain, predict, or reject that they could not before.

If the idea needs two pictures that do not share a reason, it is two concepts.

### 2. Divergence

Generate at least three teaching approaches that differ in kind, not in skin. Examples of different kinds, not a menu you must pick from:

- An explorable simulation
- A narrative
- Misconception-first
- Build it by hand
- A metaphor that becomes the formal statement
- Puzzle-driven discovery

"Different" means a learner would describe the activity differently: watching a system, inhabiting a story, assembling the objects, answering a trap, and so on. Three reskins of one dashboard do not count.

Forbid the default of converging on a previous page. Open the last live concept and the legacy studio and write down, in `DESIGN.md`, what you are refusing to copy and why that refusal is about this idea, not about taste. If a candidate genuinely is a previous format, it has to earn that choice later, in the measured comparison. It does not win by being familiar.

### 3. Build each candidate

Each candidate is a standalone page under `concepts/<slug>/candidates/<name>/`. It loads by itself. It may use the optional kit in `assets/` or none of it. It does not import another concept's markup. It has a link whose visible text is "All explainers" and whose target is the site landing page.

Write `concepts/<slug>/assessment.json` from the analysis, not from any candidate. The questions are pre/post items: explain, predict, and misconception probes. They must be answerable without referring to a button, a stage, or a widget. The same file is used for every candidate.

### 4. Selection

Run the simulated naive learner in `LEARNER.md` on every candidate. Record pre score, post score, and gain for a low-attention pass and a diligent pass. The winner is the candidate with the highest total, using the tie-breaks in that file. Structural similarity to an existing page is not a scoring category.

Promote the winner to `concepts/<slug>/index.html` (and its script, if it has one). Leave every candidate in place, including the losers, so the comparison stays inspectable.

Finish `DESIGN.md`: analysis, candidates, results, why the winner won, what lost and why. Add a `PLAYBOOK.md` entry that names the kind of idea and the lesson, and that tells the next author not to copy the page.

### 5. Gates

`npm run verify` is the only automated bar. It checks the universal gates in `SPEC.md`: the page loads, the console is empty, the three viewports do not overflow, phone targets are at least 44px, text meets the contrast and size floors, the repository is English, links resolve, and shared math tests pass. It does not check layout.

Then read the winner in a browser at 1280×720, 1024×600, and 390×844. The four judges in `RUBRIC.md` are how you notice a learner the score might have missed. They do not restore a required shape.

## What may be shared

| Shared | Role |
| --- | --- |
| `index.html` | The landing page. Lists every concept in `assets/js/manifest.js`. |
| `assets/js/manifest.js` | Slug, titles, order, and `legacy: true` for pages not yet redesigned. |
| `assets/js/kit.js` | Optional helpers. Pages may skip it. |
| `assets/js/math.js` | Pure functions worth a test. A page may compute locally instead. |
| `assets/js/draw.js`, `assets/js/ninti.js` | Optional drawing, input, and progress. `ninti.js` also still runs the retired studio for legacy pages. |
| `assets/css/ninti.css` | Landing page, guide, and legacy studio. Not a concept-page contract. |
| "All explainers" | The only required control on a concept page. |

A new concept does not get a private exception to the universal gates. It does get a private layout.

## Changing the process

A change to this process is a change to how concepts are designed, not a change that restyles every page. Write the lesson into `PROCESS.md`, `SPEC.md`, or `LEARNER.md`. Add an automated check only when the check is format-agnostic. Do not add a selector that only the current winner satisfies.

## Review prompt

Copy this to judge a candidate or a live page. Fill the brackets. The judge is a learner, not an inspector of a template.

```text
You are a learner using one Ninti page. Read harness/RUBRIC.md and
harness/LEARNER.md. Write English only.

Page: [url]
Judge: [low-attention novice | visual and interaction | information architecture | mobile]
Question: Did this design convey the concept to you, in the role of that judge?

Use the page at the viewport that judge names. Say what you understood
when you stopped, what you still had wrong, and where the page spent
your attention on something other than the idea.

Do not score the page for missing a stage rail, a sticky canvas, a
single column, or any other retired v2 studio rule. Those rules are
retired. A difference from the previous concept page is not a defect.

If the page is a new concept, also say whether it silently repeats a
previous page's format. If it does, concepts/<slug>/DESIGN.md must show
that the divergence step considered other approaches and that learner
results, not habit, kept this one.
```
