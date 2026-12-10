# Ninti specification

Ninti is a set of static pages that teach one mathematical idea at a time. A page runs from a file server or from GitHub Pages. It does not need a build step.

The harness is the process in `PROCESS.md`. This file is the contract that process has to keep. The contract is about the learner and about the site, not about a shared anatomy.

Language of the repository is English. Mathematical symbols are part of English mathematical prose. Learner-facing text, comments, documentation, and interface copy stay in English.

## What a page is for

The page exists to convey one concept to someone who does not know it. The design is chosen because that person came to understand the idea, not because the page matches its neighbors.

Two pages may use different interaction models. Diversity across the library is a feature. `PLAYBOOK.md` may suggest what has worked for a kind of idea. It must not be treated as a template.

## Cognitive contract

These are outcomes. They do not name a widget.

- The learner's effort goes to the idea. The page may be intellectually hard. It should not be hard because the learner is hunting for the point, translating a second representation that adds nothing, or reading a paragraph that restates a picture they can already see.
- A complete novice has a way in. The opening uses words and objects they already have, or it teaches the word at the moment the object appears. Formal notation is allowed when it names something the learner has already met.
- A claim the page makes and a quantity the page shows use the same numbers.
- The learner can tell what the page is asking them to do, and they can undo it.
- Color is never the only carrier of a distinction the learner needs.
- The statement of the theorem, when it appears, is one a careful text would accept, hypotheses included.
- Being wrong is a normal outcome when the page asks for a guess. The copy does not scold.
- Nothing moves on its own unless the learner asked. If the operating system requests reduced motion, playback stays paused.

How a page meets these is its own design. A story with no canvas can meet them. A single picture with no story can meet them. A page that fails them is unfinished even if the mathematics is correct.

## Universal gates

`npm run verify` enforces only these. They are format-agnostic. A redesign does not weaken them, and it does not add a selector that encodes a layout.

| Gate | Where |
| --- | --- |
| The page loads with zero console errors | 1280×720, 1024×600, and 390×844 |
| No horizontal overflow | those three viewports |
| Touch targets at least 44px on the phone | 390×844. Inline text inside a sentence or an equation is exempt. Buttons, inputs, summaries, and standalone links are not |
| Text contrast and size | WCAG 2.2 AA contrast (4.5:1, or 3:1 at 24px and larger). Visible text is at least 13px |
| English only | `lang="en"`, and no non-English script in source |
| Links resolve | relative URLs point at a file in the repository. Root-absolute URLs are rejected because they break project-page hosting. No remote script |
| Shared math | functions in `assets/js/math.js` have tests for the cases a page asks the learner to trust |
| One way home | every concept page has a link whose text is "All explainers" and whose target is the landing page |
| The landing list is the manifest | `index.html` lists `assets/js/manifest.js` in that order, and legacy concepts are marked "Legacy (pre-zero-base)" |

A concept that has been through this process also has `concepts/<slug>/DESIGN.md` and `concepts/<slug>/assessment.json`, and at least three candidate pages on disk. Legacy concepts are exempt from that trio until they are redesigned. They are not exempt from the gates.

Document skeleton that every HTML page keeps, because it is access and identity rather than layout: `lang="en"`, a charset, a viewport meta tag, a title, one `h1`, `main#main`, a skip link, a favicon, `alt` on images, and a `type` on every button.

## Assessment

`concepts/<slug>/assessment.json` is written from the concept analysis. It holds pre/post questions of three kinds:

- `explain` — the learner says the idea in their own words
- `predict` — the learner commits to an outcome on numbers the question supplies
- `misconception` — the learner accepts or rejects a sentence that encodes a known false belief

Questions do not mention a candidate's controls. The same file scores every candidate. At least three questions are `"transfer": true`: a new situation, not a sentence the page is expected to display. The live page must not contain those answer strings. A learner who can only quote the worked example fails them. The prompts, the novice persona, and the scoring rules are in `LEARNER.md`.

If a figure can be changed, a keyboard control can change it. A drag on a canvas is welcome. It is not the only path.

## Landing page and manifest

`assets/js/manifest.js` is the list of concepts: slug, question, name, title, domain, order, level, minutes, next, related, and `legacy`. The landing page is the learner's index. Cards follow that list. A legacy concept is labeled "Legacy (pre-zero-base)" so a reader knows the page is an earlier design waiting to be replaced. Progress, if a page stores any, stays in the browser.

`next` and `related` are ordinary links a page may use. They are not a required ending.

## Optional kit

`assets/js/kit.js` re-exports helpers a page can use: hi-DPI canvas sizing, a labeled range input, a polite announcement, a frame loop, number formatting, and progress stored under `ninti-progress`. `assets/js/draw.js` is optional drawing. `assets/js/math.js` is optional shared arithmetic, and it is the part the tests cover.

A page that needs none of this imports none of it.

`assets/js/ninti.js` still contains the retired studio runtime because the legacy pages call it. New pages do not have to. `assets/css/ninti.css` still styles the landing page, the guide, and the legacy studio. A new concept page brings its own presentation.

## Files for a concept

```text
concepts/<slug>/DESIGN.md
concepts/<slug>/assessment.json
concepts/<slug>/index.html          the winner
concepts/<slug>/main.js             only if the winner has a script
concepts/<slug>/candidates/<name>/  every candidate, kept
```

Register the slug in `assets/js/manifest.js` and add its card to `index.html` in that order. Paths to anything shared are relative.

## Retired: generation v2, the canvas-first studio

The following were the contract through the v2 studio. They are retired. A checker must not require them. A review must not treat their absence as a defect. A new page must not be bent until it satisfies them.

Retired layout and structure:

- Six stages, in that order, with the role names Notice, Explore, Name, Connect, Predict, Apply
- A sticky picture, a paper fade, a single canvas-first column, and a width token for that column
- `[data-primary]` directly under a plain-language line, with the stage panel as the next sibling
- One equation slot, gloss chips, a symbol line, and `onHotTerm` as the only legal link between a word and a figure
- One prediction at a time inside `[data-predict-stepper]`, with Check and Show me as required labels
- Takeaways of at most 12 words, stages of at most two sentences, and a ban on specific words before stage 3
- A concept switcher, a "1 of 5" position, a closure card, and a "You finished this explainer" line
- `templates/concept/` as a mandatory base
- A ban on page-specific stylesheets
- Above-the-fold rules that required the canvas and the primary control to share the first viewport
- Nested-scroll, stage-rail, and "one rust button" assertions that described that chrome

The v1 shell those rules replaced (a 5/7 split, a "So far" trail, a progress meter) stays retired as well.

What survived the retirement is the cognitive contract and the universal gates above. Cause and effect, a novice's words, a guess before a reveal, and an honest theorem are outcomes a design may reach by any means. They are not a parts list.

The legacy pages may keep using the retired markup until each is redesigned. Their markup is not evidence that the rule is back.

## Verification

```bash
npm install
npm run verify
```

- `npm run check` — files, English, links, document skeleton, manifest, assessment shape, and the lock-in note in `RUBRIC.md`
- `npm test` — `assets/js/math.js`
- `npm run smoke` — headless Chrome on every public HTML page at the three viewports

`npm run serve` starts a static server at `http://127.0.0.1:4173/`.

A concept is done when the gates pass, `DESIGN.md` records the measured comparison, and the live page is the candidate that won it.
