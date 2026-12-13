# Design process

Ninti teaches one mathematical idea at a time to someone who does not already know it. The purpose of a page is to convey that idea. The optimal way to convey it is designed from zero for each concept. A page that looks unlike the previous one is a success, not a defect.

The harness prescribes this process. It does not prescribe a medium, a layout, a stage count, a widget, or a visual system. Interactive is one option among the formats below. It is not the default.

Language of the repository is English. Analysis, prompts, pages, and commit messages stay in English.

## What was retired

Generation v2, the canvas-first studio, is retired. It is not the default, not the template, and not the thing a review is trying to protect. The retired rules include:

- A fixed path of six stages (`hook`, `intuition`, `bridge`, `formal`, `predict`, `transfer`)
- One sticky canvas, one column, and a single instrument that every stage shares
- Shared concept-page markup (`data-stage`, `data-primary`, `data-eq-slot`, `data-predict-stepper`, and the rest of that vocabulary)
- A required concept stylesheet that sets the column, the stage rail, and the chrome
- `templates/concept/` as the file a new concept is copied from
- Any checker assertion whose selector only makes sense for that studio

Those rules were a hypothesis about how to teach. The hypothesis is no longer binding. No live page has to use that studio, and a new concept must not copy it by default.

`SPEC.md` states the retirement in full. `RUBRIC.md` says how a review judges a new design without turning the old shell into a defect list.

## One concept

Run the steps in order. Do not skip divergence because a previous page scored well. `PLAYBOOK.md` is a hint about kinds of ideas. It is not permission to reuse a layout.

### 1. Concept analysis

The Designer writes this in `concepts/<slug>/DESIGN.md`. It is not the source of the exam. The Examiner has already frozen the bars from the concept name alone.

- The essential idea, in one ordinary sentence, including the hypotheses a careful statement needs.
- What a complete novice does not have: words, distinctions, or a picture.
- The misconceptions that feel obvious and are wrong.
- What "understood" looks like, as five gates: what the named concept is (its statement), why it was needed, what concrete problems it solves, a procedure the newcomer can carry out on a fresh example, and the misconception the statement overturns. Missing any one of them means the newcomer did not understand.
- The medium you propose to try first, and why that medium fits this idea. The proposal is a hypothesis. The comparison can reject it.

If the idea needs two pictures that do not share a reason, it is two concepts.

## Roles

Use these names. Do not invent substitutes.

| Role | Job |
| --- | --- |
| Designer | Analyzes the concept, diverges on teaching approaches and media, and builds the candidate pages. |
| Examiner | Goes first. The only input is the concept name, plus the Examiner's own expertise. Writes the five pass bars, including definition, and the fresh example in `concepts/<slug>/exam/`. Does not read the Designer's analysis, any candidate, or any previous `DESIGN.md`. |
| Auditor | Reviews the Examiner's bars for leniency before they are frozen. Rejects a bar a reader could pass without having acquired the concept as an expert would recognize it. Records rejected drafts, reasons, and the final approval in `DESIGN.md`. |
| Skimmer | The low-attention newcomer. A wall of text bounces them. Otherwise they spend the reading budget. |
| Reader | The diligent newcomer. They finish the page, including text that starts hidden, and they do every exercise. |
| Grader | Judges the Skimmer trace and the Reader trace against the five gates. The verdict is acquired or did not understand. |
| Gatekeeper | `npm run verify`. The universal gates. It does not judge whether the concept was acquired. |

The Designer does not read `concepts/<slug>/exam/`. The Examiner does not build the pages. The Auditor does not relax a bar to rescue a candidate. The Grader is the first role that reads both the exam and the pages.

### 2. Examination and audit

The Examiner goes first. The only input is the concept name. The Examiner does not read the concept analysis, any candidate, or a previous `DESIGN.md` or assessment. The exam is `concepts/<slug>/exam/assessment.json`: five pass bars, including `definition`, and one fresh example. That directory is for the Examiner, the Auditor, and the Grader. It is not Designer material.

The bars must cover all of these, at the level an expert would require, not a toy shortcut:

- Definition: what the concept is, under its name. The statement or formula, what the result means in plain words, and how a property follows from it. A list of consequences with no statement fails. A formula whose result is only a symbol, or a vague verb such as "turns evidence into the cause", fails.
- Background and motivation: why anyone thought of the idea, including the historical problem they faced.
- Use: concrete problems it solves or historically solved.
- Procedure: the standard way to compute or use it, including the usual formula, not a counting trick that avoids the formula. The fresh example must make the newcomer carry out that procedure, and its result is not printed on the page.
- Core: the idea itself, including the misconception it overturns.

The Auditor then tries to pass each bar without having acquired the concept. A bar that allows that is rejected, rewritten by the Examiner, and audited again. `DESIGN.md` records the rejected drafts, the reasons, and the approval. Only then are the bars frozen.

### 3. Divergence

Generate at least three teaching approaches that differ in medium, not in skin. At least one candidate involves no interaction at all. Three widgets on one dashboard do not count. Three essays that differ only in tone do not count either, unless the set also contains a genuinely different format.

Formats that can be archived on this site and graded, not a menu you must exhaust:

- A short prose essay
- An illustrated or comic-style story
- A dialogue
- A sequence of small problems the learner does on paper
- A multi-part series, read over several sessions
- A single printable sheet
- An interactive page

"Different" means a learner would describe the activity differently: reading a piece of prose, following a story, working a problem by hand, coming back for a later part, or changing a picture. Audio and video are not candidates. `SPEC.md` says why the grader cannot score them.

Forbid the default of converging on a previous page, and forbid the default of converging on interactive. Open the last live concept and the legacy studio and write down, in `DESIGN.md`, what you are refusing to copy and why that refusal is about this idea, not about taste. If a candidate genuinely is a previous format, it has to earn that choice later, in the measured comparison. It does not win by being familiar.

### 4. Build each candidate

The Designer writes the concept analysis in `DESIGN.md` from the idea itself, then builds each candidate as a standalone page under `concepts/<slug>/candidates/<name>/`. The Designer does not open `exam/`. The pages teach the analysis, not a fresh example the Designer has not seen. A candidate loads by itself. It may use the optional kit in `assets/` or none of it. It does not import another concept's markup. It has a link whose visible text is "All explainers" and whose target is the site landing page.

### 5. Grading

The Grader runs the protocol in `LEARNER.md` on every candidate, including the non-interactive one. The Skimmer and the Reader are judged on the same five gates, including definition. Record acquired or did not understand for each, the depth note on each dimension, and the Skimmer's reading trace. Rank by Skimmer acquisition, then Reader acquisition, then depth. A Reader pass does not rescue a Skimmer failure. An interactive page does not win by being the familiar medium.

Promote the winner to `concepts/<slug>/index.html` (and its script, if it has one). Leave every candidate in place, including the losers, so the comparison stays inspectable.

Finish `DESIGN.md`: analysis, candidates, results, why the winner won, what lost and why. Add a `PLAYBOOK.md` entry that names the kind of idea and the lesson, and that tells the next author not to copy the page.

### 6. Gatekeeper

`npm run verify` is the Gatekeeper. It checks the universal gates in `SPEC.md`: the page loads, the console is empty, the three viewports do not overflow, phone targets are at least 44px, text meets the contrast and size floors, the repository is English, links resolve, and shared math tests pass. It does not check layout.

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
Judge: [Skimmer | visual and interaction | information architecture | mobile]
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
