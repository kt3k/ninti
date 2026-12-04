# Improving the harness

This is the development harness: the repeatable way a review changes Ninti. `SPEC.md` is the contract a page must meet. `RUBRIC.md` is the score. `AUTHORING.md` is the order of work for a new concept. This file is the order of work for changing the harness itself.

The review cycle is four lenses. Pull requests #3 through #7 were the first passes, and they were written as five lenses. Pull requests #3 and #4 were originally run as separate passes — interaction friction, then novice vocabulary — and are now consolidated into Lens 1. Pull request #5 is Lens 2, pull request #6 is Lens 3, and pull request #7 is Lens 4. Each pass inspected the rendered pages, wrote the lesson into the shared harness, regenerated every public page, and left automated checks behind so the next lens could not undo it. A later lens uses the same loop. The four lenses improve the current shell. Preventing structural lock-in, below, says when that shell itself may be replaced.

Language of the repository is English. Reviews, prompts, commits, and the pages they produce stay in English.

## The harness-first rule

Four invariants hold on every round. A review that breaks one of them is not finished.

1. **Look at the rendered page.** The round opens the built site in a browser and uses it. Screenshots of the first screen, and a pass through the live controls, are the evidence. Reading `main.js` is not a review.
2. **Change the shared harness.** A fix lands in `harness/`, `assets/`, `templates/concept/`, or `tools/`. The concept pages are output. They do not grow a private stylesheet, a one-off rule, or a DOM patch that the template would not also grow.
3. **Regenerate every public page.** `index.html` and every concept page are rewritten from the updated template and the shared assets. The noscript rule that reveals stages is the only `<style>` block a page may carry.
4. **Ratchet the lesson.** A qualitative finding becomes an assertion in `npm run check`, `npm test`, or `npm run smoke` before the round merges. `npm run verify` runs all three. Classify the assertion as an outcome or as a current-generation mechanism, as Preventing structural lock-in describes. Outcome checks stay green across a redesign. A mechanism check is replaced only when a clean-slate round promotes a new shell.

A defect that appears on two pages, or that the next concept copied from `templates/concept/` would inherit, is a harness defect. A misspelled word on one stage is copy. If a second page would need the same sentence, the sentence belongs in the template and the checker.

## One round

Run the lenses in order. Finish a lens, merge it, then start the next. Each lens assumes the previous checks are already in `npm run verify`.

### 1. Inspect the live pages through one lens

Serve the site (`npm run serve`) and open `http://127.0.0.1:4173/`. Walk the landing page and every concept page as the persona for this lens. Use the viewport that persona actually has, and capture a screenshot of the first screen before you scroll.

The viewports the suite already knows are:

| Name | Size | Form factor | Where it lives |
| --- | --- | --- | --- |
| `laptop` | 1280×720 | PC, desktop | `layoutViewports` in `harness/checklist.json` |
| `short` | 1024×600 | PC, compact laptop | `layoutViewports` in `harness/checklist.json` |
| phone | 390×844 | Mobile | the mobile pass in `tools/smoke.mjs` |

Lens 1 uses all three, on PC and on mobile, and it scores both of its sub-checklists at each size. The section for that lens says so, and the review prompt repeats it. A later lens names the size it is judging, and it rechecks these three when a change can move the first screen.

Record concrete evidence: what was on screen, what you touched, what the picture did, and any console error.

### 2. Synthesize harness-level defects

Separate a harness defect from a one-off content tweak, then rank what you found.

| Priority | Meaning |
| --- | --- |
| P0 | The lens cannot pass, or an earlier lens’s check would fail. Fix this before anything else. |
| P1 | The template would copy the defect onto the next concept. It belongs in the spec, the stylesheet, the runtime, or the checker. |
| P2 | One page’s wording, inside the contract. Promote it to P1 if a second page would need the same sentence. |

Write the pass criteria down before changing pixels. A finding with no pass line will not survive into the checker.

### 3. Upgrade the shared harness

Update the contract and the implementation together.

- `SPEC.md` gains the rule. `RUBRIC.md` gains a row. A row the checker can see is marked `check`. A row only a reader can judge stays `judgment`.
- `assets/css/ninti.css`, `assets/js/ninti.js`, `assets/js/draw.js`, `assets/js/manifest.js`, and `templates/concept/` implement the rule once.
- `tools/check.mjs` and `tools/smoke.mjs` assert it. A comment on the assertion names the outcome it protects. A mechanism assertion is also marked with its generation (`v2` today). Mathematical facts go in `assets/js/math.js` and `tools/math.test.mjs`.
- `harness/guide.html` stays the short version of the same contract.

### 4. Regenerate the pages

Rewrite `index.html` and every `concepts/<id>/index.html` from `templates/concept/` and the shared assets. Page scripts keep their mathematics and call the shared helpers. They do not add a stylesheet.

### 5. Verify, then merge

```bash
npm install
npm run verify
```

`verify` is the evidence that every earlier lens still holds and that this lens’s new checks hold:

- `npm run check` — structure, the accessibility floor, and the harness rules
- `npm test` — the shared mathematics
- `npm run smoke` — headless Chrome on every public page, with zero console errors, at 1280×720, 1024×600, and 390×844

A green checker does not replace the browser pass in step 1. A screenshot does not replace `verify`. Both are required. When both are clean, merge to `main`. The Pages workflow deploys the public files.

## Why the lenses stay in this order

Each lens builds on a page the previous lens has already made true, and the checker keeps that truth. Reordering them thrashes: a later lens would restyle or rename controls that an earlier lens then has to move again.

The low-attention reader used to be split across two lenses. Pull requests #3 and #4 ran that reader as two passes. They are one persona, so they are now Lens 1, with two sub-checklists. Friction is scored first inside the lens. The jargon checklist is part of the same pass, so interaction work cannot crowd the novice checks out.

1. **Engagement and words first, on a desk and on a phone.** A bored person who never touches the page learns nothing, and a person with no vocabulary for the field cannot use a label that is already the theorem. Lens 1 makes the first screen touchable at 1280×720, 1024×600, and 390×844, and it requires everyday words before formal notation. The phone is part of this lens. Leaving the opening for Lens 4 would ship a first screen that only works on a desk, or only for someone who already knows the words.
2. **Craft second.** Lens 2 sets type, one accent, and the shared canvas helpers. The opening is already stable, so the visual system is applied once. Pull request #5 did this work while the shell was still the 5/7 card. Generation v2 replaced that split. The craft outcomes remain with this lens.
3. **Structure third.** Lens 3 gives the set of pages one manifest, one set of stage roles, and a real ending. Wayfinding uses roles the visual system already knows how to draw.
4. **Touch fit last.** Lens 4 finishes 390×844 as a touch interface: 44px targets, a sticky canvas paired with its slider, fluid equations, scroll restoration. Lens 1 already required the phone to be engaging and readable in everyday words. Lens 4 applies the touch rules to components whose names and roles are no longer moving.

Lens 1’s phone question is “can you start, in words you already have?”. Lens 4’s phone question is “can you finish comfortably?”. Both are required. They are not the same pass.

## Lens 1 — Low-Attention + Complete Math Novice

The reader will touch the page and then leave, and they have no vocabulary for the field. The first screen has to offer that touch, in everyday words. A prose wall, a card that scrolls inside the page, a widget that opens blank, or a formal term before the picture has earned it fails the lens on a desk and on a phone alike.

The two jobs stay in one lens because they are one persona. They stay two sub-checklists so a friction fix cannot end the round before the novice checks are scored. Score checklist A, then checklist B, at every viewport. One failed cell fails the lens.

### Viewports

Inspect PC and mobile, in this order, on the landing page and on every concept page. Screenshot the first screen at each size, then use the primary control, then read stages 1 and 2. All three sizes are required for both sub-checklists.

| Size | Form factor | What Lens 1 asks there |
| --- | --- | --- |
| 1280×720 | PC, desktop | Both sub-checklists. The concept cards, and on a concept page the canvas together with `[data-primary]`, sit in the first screen. Labels, readouts, and the equation gloss are large enough to judge. |
| 1024×600 | PC, compact laptop | Both sub-checklists. The same first screen still fits when the height is tight. A newly revealed control does not push the picture off that screen. |
| 390×844 | Mobile, phone | Both sub-checklists. The picture is in the first screen. The primary control is the next thing under it. No paragraph stands between them, and the instrument does not trap scroll. Early-stage words are still everyday words at this size. |

On the phone, “above the fold” means the canvas is in the opening view and `[data-primary]` sits directly under it. The sticky canvas keeps the picture on screen while that control is used. The learner does not scroll through copy to find either one.

These three sizes are the Lens 1 viewport specification. Later lenses may look harder at one of them. None of them may drop a size from this list, and none of them may drop a sub-checklist.

### Checklist A. Interaction Friction

| Check | 1280×720 | 1024×600 | 390×844 |
| --- | --- | --- | --- |
| Immediate interactive affordance above the fold, on PC and on the phone | Required | Required | Required |
| Zero prose walls | Required | Required | Required |
| Zero nested scrolling | Required | Required | Required |
| Live initial state | Required | Required | Required |
| Single-step prediction flow | Required | Required | Required |

Pass:

- Landing cards are fully above the fold at 1280×720 and 1024×600. At 390×844 the landing is a single column, and the first card is on screen with no philosophy essay in front of it.
- On every concept page, at all three sizes, the canvas and `[data-primary]` are the opening interaction: together in the first viewport on the PC sizes, and as a sticky picture with the control immediately under it on the phone.
- The hook shows that primary control and a populated picture. Hint chips sit in normal flow. The canvas opens live, on a picture that already has something in it. An empty placeholder fails the lens.
- One `[data-predict]` form is visible. Locking a guess runs `paintReveal` on the widget that is already on screen. The next question appears only after that one.
- The console stays empty at every size.

### Checklist B. Jargon & Prerequisite Scaffolding

| Check | 1280×720 | 1024×600 | 390×844 |
| --- | --- | --- | --- |
| Everyday words before formal notation in early stages | Required | Required | Required |
| Stage-gated controls and readouts | Required | Required | Required |
| Always-visible plain-word equation glosses | Required | Required | Required |
| Takeaways of at most 12 words | Required | Required | Required |
| Live canvas scenario setup before predictions | Required | Required | Required |

Pass:

- Stage 1–2 tabs, readouts, and the primary label use everyday words. No Greek letters and no formal terms (secant, posterior, epicycles, eigenvector, determinant, matrix) before stage 3.
- Stage 1 shows one primary control and at most two readouts. Everything else uses `data-from-stage` or `data-stages`. Rare controls sit in `details[data-more]`. A control that appears later does not push the picture off the first screen that checklist A just cleared, at any of the three sizes.
- Every core symbol has `data-gloss` in at most eight everyday words, visible without hovering. Tap or hover lights the picture.
- Every stage opens with `p.takeaway` of at most 12 words, then at most two sentences.
- The active prediction’s `setup` scenario paints the case on the live canvas before the guess. **Show me** reveals it. The explanation is one sentence that starts with “Because”.
- The landing card leads with the question, then the concept name, with a domain, a level, and that concept’s own minute cue.

### What this lens encodes

Pull requests #3 and #4 were originally run as separate passes, the first and second of the five lenses in pull requests #3 through #7. They are now this one lens. Rubric rows 18–25 are the friction score. Rubric rows 26–31 are the jargon score.

Pull request #3 wrote the engagement contract into the harness and regenerated every page.

- Thumbnail cards precede `details[data-philosophy]`.
- `[data-primary]` is the sibling under the plain-language line. Smoke checks that pair at `laptop` and `short`.
- The instrument fits the viewport and does not set `overflow: auto`. The equation is not clipped.
- Six stage tabs share one row. Pull request #3 also added `[data-stage-meter]`. Generation v2 removed the meter. The selected step’s underline is the progress.
- A stage is at most two short sentences.
- `[data-predict-stepper]` shows one question.
- `[data-eq-slot]` is the only place an `.eq` may live.
- The opening draw is populated. Drags use `grabHandle`. Terms are visibly pressable. `setupCanvas` follows `devicePixelRatio`, capped at 2.

Pull request #4 wrote the novice contract. `onScenario`, `markSuccess`, `[data-plain]`, `[data-success]`, and `details[data-deeper]` for optional machinery. The checker rejects early jargon, a long gloss, a takeaway past 12 words, a stage-1 cockpit, and a Because line that is missing or longer than one sentence.

The phone rows in both checklists are part of this lens, including on the first round. A miss found at 390×844 is fixed in the shared harness and added to the 390×844 smoke pass before merge. Touch targets, sticky pairing, and `clamp()` stay with Lens 4. Whether a learner can start on a phone, and whether the opening words are everyday words, stays with Lens 1.

The first Lens 1 pass on the v2 studio found three harness misses. From stage 2 on, the takeaway and the prediction sat below controls that appear later, at 1280×720, 1024×600, and 390×844. Gloss chips stretched across the card, away from their symbols, and Σ, √, and sin had no plain-word gloss. Every lede was more than one sentence, and the derivative lede stated the result. The stage panel now follows the primary control, the canvas stays sticky, a stage change brings the idea back under the picture, and each visible symbol carries its gloss.

## Lens 2 — Visual & Interaction Designer

The page should look like one editorial object. Hierarchy, alignment, and a single accent do the work that extra boxes and extra colors would fake.

### Viewports

Judge the craft at 1280×720 and 1024×600. Recheck 390×844 when a visual change can move the first screen. Lens 1’s three sizes, and both of its sub-checklists, still have to pass.

### Pass

- Display headings use `clamp(2rem, 4vw, 3rem)`. Body text stays 17px on a 1.55 line. Takeaways read as serif pull-quotes with a rust rule. JetBrains Mono is reserved for numeric readouts, with `tabular-nums`. Labels, tabs, chips, and glosses stay at least 13px.
- The concept shell is one canvas-first column inside a container 1120–1200px wide. Pull request #5 required `minmax(0, 5fr) minmax(0, 7fr)` and a “So far” trail in the narrative column. Generation v2 replaced that split. A current pass does not restore it.
- The canvas is full-bleed on the paper tint. Readouts are a hairline stat row. A card does not sit inside a card. The instrument is not a second bordered card.
- Rust (`--accent`) is the single primary action. Equation terms use colored underlines, and the gloss is always visible. Sliders are custom-styled: accent fill, focus halo, label left, tabular value right.
- `drawLabel`, `drawAxis`, `drawArrow`, and `layout` read the CSS tokens. Grid lines are hairlines at about 12% ink. Labels stay inside the frame.
- The landing page is an equal-height editorial grid. Each card is a 16:9 thumbnail in the shared palette, the question, then the name and the meta line.

### What this lens encodes

Pull request #5, originally the third of the five lenses in pull requests #3 through #7. The checker requires the fluid display size, the single canvas-first column, the container width, `appearance: none` sliders, `--pct`, `tabular-nums`, and the pull-quote rule. It rejects a second stylesheet. Smoke rejects a nested card border, an unstyled slider, a second rust primary button, and type under 13px. The 5/7 split that pull request first required is a v1 mechanism. Generation v2 replaced it, and the checker now requires the column.

The first Lens 2 pass on the v2 studio found the compact header kicker at 11.5px, the concept title level with the takeaway on a short screen, and rust used for labels, the hint dot, and the selected step as well as the action. On Predict the rust button was Next stage, while Check was quiet. On Apply, Play or Draw one and the Next link were both rust. The sticky picture cut scrolling text on a 1px hairline. Landing thumbnails were capped below 16:9. The kicker is now 13px and quiet, the title sits above the takeaway, one button is rust and on Predict it is the guess, the picture fades into the page, stage prose stays within 40rem, and the thumbnails are 16:9.

## Lens 3 — Information Architecture (IA) Expert

The learner always knows where they are, what this stage is for, and where to go when the page ends. Authors and learners do not share a header.

### Viewports

Read the landing sequence, the learner header, and Stage 6 at 1280×720. The same structure is present at 1024×600 and 390×844. Smoke’s information pass uses 1280×720.

### Pass

- `assets/js/manifest.js` is the only list of concepts: slug, domain, order, level, minutes, next, related, synthesis, and stage topics. Landing order, breadcrumbs, the concept switcher, and Stage 6 links are generated from it and checked against it.
- The learner header is the Ninti mark (named as the way home), `Domain · short label`, the title, a position such as `1 of 5`, and a concept switcher with a disclosure marker. The word Harness is not in that header. The document title repeats the `h1`.
- Stage tabs use one role set: Notice, Explore, Name, Connect, Predict, Apply. The page’s topic stays in the accessible name. A visited stage shows a check. The count says Step, not Stage.
- Each stage has one `[data-finding]`, an insight rather than an instruction, kept for the author and the checker. There is no “So far” log. The last stage ends with `[data-closure]`: “You finished this explainer.”, the synthesis, **Next** (or **Start again** when the manifest next wraps, with All explainers as the primary link), related concepts, All explainers, and Replay from the start.
- **Check** locks the guess. **Show me** reveals it. The cue in `[data-action-cue]` names the button that is on screen and sits in that button’s row. A control’s label is not repeated in the prompt or the heading.
- `[data-symbol-key]` sits in the instrument, directly under the equation, from stage 3 on.
- Landing cards follow the manifest. The first card wears “Start here”. The meta line is `Domain · level · ~N min`. Progress stored in this browser shows “Resume · {role}” and opens that step, or “Completed ✓”, and the note says “Progress stays in your browser; nothing is sent.” Learner copy does not say harness, template, rubric, or a numbered stage.
- Guide, specification, rubric, and this process sit in the footer row `[data-for-authors]`, apart from the learner note.

### What this lens encodes

Pull request #6, originally the fourth of the five lenses in pull requests #3 through #7. `assets/js/manifest.js`, `assets/js/home.js`, and the information-architecture checks in `tools/check.mjs`: manifest order, closure, breadcrumb, switcher, stage roles, non-imperative findings, the symbol key’s position, and the author row. Smoke checks local progress, Stage 6’s next and replay links, and a learner header with no Harness link. The “So far” trail that pull request included is a v1 mechanism. Generation v2 removed it. The finding sentence and the closure remain. The v2 pass of this lens keeps that closure and makes the path honest: Resume names the role and opens that step, the count says Step, replay says “Replay from the start”, the ending says you finished, and a wrap back to an earlier concept says Start again with the library as the primary way out.

## Lens 4 — Mobile UI Designer

The phone already survived Lens 1’s friction and jargon pass. This lens makes the same page comfortable to operate at 390×844.

### Viewports

390×844, with touch. Recheck 1280×720 and 1024×600 after the stylesheet changes so a touch rule does not crush the desk layout. Lens 1’s three-size checklist, both sub-checklists, still has to pass.

### Pass

- Buttons, the concept switcher, stage choices, closure links, footer links, and range inputs have a target at least 44px tall. Slider thumbs are 28px inside that hit area.
- Below 540px the landing grid is one column. Titles keep a readable measure, and the last card is not an orphan beside an empty cell.
- Hidden readout cells are `display: none`. Hairlines are drawn only between cells that are visible. No stray empty stat cell.
- Up to 820px the canvas stays sticky, short, and on a paper backdrop, so a slider below it does not scroll the picture away. The concept switcher stacks above that canvas.
- Equation type uses `clamp()` and stays inside the card. Gloss chips wrap in a tidy grid, and on a phone each chip is a 44px target. The symbol key sits in the instrument, directly under the equation.
- Next, Previous, a stage tab, and Replay scroll the picture back into view when the page has moved past it.
- A dense picker, such as Fourier’s twelve circle sizes, wraps to two rows of six. Dragged canvases use `touch-action: none`. Canvases without a pointer drag use `pan-y`.
- The console stays empty. There is no horizontal overflow.

### What this lens encodes

Pull request #7, originally the fifth of the five lenses in pull requests #3 through #7. The stylesheet carries the 44px floor, the single-column landing grid, the sticky phone canvas, `touch-action`, and the fluid equation size. Smoke at 390×844 rejects horizontal overflow, a multi-column landing grid, a short target, a stray readout divider, a symbol key left below the stage buttons, and a stage change that leaves the learner mid-page.

The v2 studio pass found the phone rules still missing their targets. A closure Next link is an anchor, so a `min-height` on `.btn` did nothing until the anchor became a flex box. The 40px desk veil covered the sentence under the picture on a phone, and at 1024×600 it covered the takeaway while Check sat past the fold. A three-band canvas used minimum heights that no longer fit the frame, so the last caption was clipped. The shared fix is a 20px phone veil, a stage scroll that clears the veil and keeps Check on screen, `touch-action: pan-y` on sliders, a stack that gives each panel a minimum height, and `fitBands` for captions that share one canvas.

## A later lens

Lens 5 and after use the same five steps and the same harness-first rule. Name the persona, name the viewport, write the pass criteria, then change the shared harness. Add the new assertions beside the ones already in `npm run verify`. A new lens that needs an earlier check relaxed has not found a fix yet.

A few lenses that fit this loop when someone is ready to run them:

| Lens | What the reviewer does | What the ratchet would gain |
| --- | --- | --- |
| Accessibility, screen reader, keyboard only | Complete a concept from the skip link, with a keyboard and with a screen reader, at 1280×720 and 390×844. | Focus order, name, and role checks beyond the current floor. A smoke path that tabs through a prediction and hears `[data-live]`. |
| Print and offline | Print a concept, and load the site with the network blocked after the first response. | The print rules in `ninti.css` asserted against a real page. The existing ban on remote scripts extended to fonts and images a reviewer can still see requested. |
| Localization | Read every learner string against one locale contract. The repository is English today, and the checker rejects a non-English script. | Strings that today are copied per page move into the manifest or the template, with a check that a new concept cannot invent a second wording for a shared control. |
| Educator, classroom | Project a page, reset progress, and see whether a room can finish in the minutes the card promises. | A visible reset for `ninti-progress`, and a rubric row for whether the minute cue matches a full pass. |

Write the pass line into `SPEC.md` and `RUBRIC.md` in the same round that writes the check. Then regenerate the pages. Replacing a mechanism check is a clean-slate promotion, described next, and it is done in the open.

## Preventing structural lock-in

The four lenses improve one shell. They can also freeze it. A check that once protected a learner can later protect a widget the learner no longer needs. This section is how a round tells those apart, and how a later round may replace the shell.

### Outcomes and mechanisms

An **outcome** is a learning or interaction result the next shell still has to deliver. A **mechanism** is the current interface hypothesis for delivering it. The v1 shell was six numbered stages in a 5/7 split, a “So far” trail, a meter, a symbol-key disclosure, and a card that shrank the picture to fit the viewport. v2, recorded below, replaced that shell. A later architecture is allowed to beat v2 on the same outcomes.

| Outcome, kept permanently | What the learner gets | v2 mechanism that currently delivers it |
| --- | --- | --- |
| Immediate interaction above the fold | A picture and a way to change it are on the first screen, at 1280×720, 1024×600, and 390×844 | Canvas-first column; `[data-primary]` under the plain line; landing cards before the philosophy |
| Everyday words before formal notation | The opening stages use words a novice already has | The stage 1–2 label ban; always-visible glosses; one symbol line instead of a key |
| Cause and effect stay paired | The gesture and the picture answer each other, and a guess precedes the reveal | One instrument, `onScenario`, `paintReveal`, one equation slot |
| No dead ends | The page opens populated, and the last stage offers a way onward | Hint chip, grab handle, visited steps, closure, manifest `next` |
| Touch ergonomics | A target can be hit. The page does not overflow or trap scroll | 44px floor, `touch-action`, sticky canvas on a phone |
| Quiet, honest runtime | The console stays empty. The sentence matches the figure. The page is English and static | `npm test`, the console watcher, the script and language scans |

The middle column is the ratchet. The right column is the current generation.

`tools/check.mjs` and `tools/smoke.mjs` follow four rules.

- An assertion that protects an outcome stays. A redesign keeps the assertion, or rewrites the selector so the same outcome is still tested. Removing it so a new shell can pass fails the round.
- An assertion that protects a mechanism is commented with its generation: `v2` today. The v2 mechanisms are the single canvas-first column, six single-word steps on one row, the symbol line under the equation, one prediction at a time, one sticky picture, the compact header (`Ninti`, domain, title, `1 of 5`), and the closure. The v1 mechanisms this generation replaced are listed under Generation v2.
- A lens round leaves a `v1` check in place. A clean-slate round replaces one only in the same change that promotes a new shell, and only after that shell beats v1 on the outcomes. The replacement comment names the new generation.
- A new check uses the same split. When the selector is a widget, the comment names the outcome the widget serves. `npm run verify` remains the gate. Zero console errors are an outcome.

### Clean-slate round

Run one after a full four-lens cycle. Run one whenever a new concept has to be bent to fit the template.

1. Set the current HTML, CSS, and six-stage shell aside. Keep the cognitive contract in `SPEC.md` and the outcome list above. Leave the concept’s mathematics in `assets/js/math.js`.
2. Hand a prototype pass the outcomes only, plus one representative concept. Bayes is the default: the crowd, the test, and the count are already concrete.
3. Build two or three base architectures that do not share a shell. Three worth building: scrollytelling, a full-bleed canvas with a few floating controls, and a puzzle-first dialogue in which the picture answers one question at a time.
4. Open the prototypes and the current site side by side in the browser. Walk all four lenses. Lens 1 still means 1280×720, 1024×600, and 390×844, with a screenshot of each first screen, and both of its sub-checklists.
5. Promote a prototype to the next generation only when it beats v1 on the outcomes. A tie keeps v1. A win becomes the shared harness: one shell, every public page regenerated from it, outcome checks preserved, mechanism checks rewritten and marked with the new generation.

The harness-first rule still applies to the winner. A prototype that is better only as a single page stays a prototype.

### Subtraction review

Run this after a full four-lens cycle, and again before a clean-slate round starts. Read the rendered pages and ask two questions.

- If half the chrome had to go — the stepper, the “So far” rail, the breadcrumbs, the symbol key, the closure card — what still causes the understanding, and what is scaffolding the lenses accumulated?
- Is any concept being bent so it will fit the shared template?

A mechanism that fails the first question is removed in the shared harness. The outcome it was serving stays, with a check that still enforces it. When the second answer is yes, that concept is the one the clean-slate round prototypes.

## Generation v2 — canvas-first studio

Promoted after the five-lens cycle, on Bayes, at 1280×720, 1024×600, and 390×844. v1 did not tie. At 1024×600 the crowd was a strip, because the card’s height was `calc(100dvh - 540px)` after a left column had already spent the screen on chrome.

Three architectures were set against that screen:

| Architecture | What happened to the outcomes |
| --- | --- |
| v1 narrative-instrument, the 5/7 card | The picture, the sentence, and the gesture were in different columns. The same idea was a title, a lede, a dual-line step, a pull-quote, a heading, a paragraph, a card title, and a prompt. At 1024×600 the picture lost. |
| Unified overlay | A prompt and a slider floating on the Bayes grid cover the people, which are the data. Cause and effect get worse. Predictions and the equation have nowhere to sit without a second layer. Not promoted. |
| Streamlined 5/7 | Fewer labels in the same two columns. The height budget is still the card, so the picture stays starved at 1024×600. A tie at best. Not promoted. |
| Canvas-first studio | One column. The picture is first and stays large enough to read at all three sizes. The plain sentence and the one control sit directly under it. One takeaway follows. Six single-word steps replace the dual-line rail, the meter, and the “So far” log. Promoted. |

Subtracted from the shared harness, and the outcome that still holds:

| Removed | Why it was scaffolding | Outcome that remains |
| --- | --- | --- |
| Breadcrumb trail beside the brand, the title, and “1 of 5” | Three wayfinding systems for five pages. The brand already says Ninti. | Header still carries Ninti, the domain, the title, and the position |
| Display-size `h1`, the second stage `h2`, the card title, and the visible prompt | Four headlines for one idea | The `h1` names the page. The takeaway is the idea of the moment. `#prompt` stays for assistive tech |
| Topic printed under every step, and the progress meter | A second line and a second progress widget. The selected step already shows the place | Six roles on one row. The topic remains in the accessible name. Visited steps show a check |
| “So far” log | A growing repeat of lines the learner just read | Previous, Next, and any earlier step. The finding sentence stays in the source |
| Symbol-key disclosure and its bullet list | The gloss chips already name every symbol | One sentence under the equation. Bayes still defines H, D, `P(H|D)`, and `P(D)` |
| Bordered instrument card, and the rule that the card must be shorter than the viewport | The rule is why the picture shrank | No nested scroller. The equation is not clipped. The page scrolls |

The cognitive path is unchanged: hook, intuition, bridge, formal, predict, transfer. What changed is the chrome around that path.

## Round 5 — structural lock-in prevention

Run after the v2 four-lens cycle (pull requests #11 through #14), on the rendered site at 1280×720, 1024×600, and 390×844. The question was whether those lenses had patched around a flaw in the column, or whether the column still holds once the patches are simplified.

### What the cycle had accumulated

The picture was already sticky at every width. Text sliding under it was sliced on the canvas edge, so a paper fade was added. The fade was then animated with scroll: 8px at rest, 40px hanging *below* the box on a desk, and a second keyframe of 20px on a phone because the 40px hang covered the sentence. `scrollStageIntoView` read that hang and ran again on later frames, because scrolling changed the fade, which changed how far the takeaway had to sit. At `max-height: 640px` the picture was shrunk again so the takeaway and Check could fit under the 40px hang at 1024×600. A further query at 820×700px shortened it once more. The phone rule repeated `position: sticky`, which the base rule already set. None of that is a learner outcome. The outcomes are: the picture stays with the idea, the sentence under it is readable, and Check is on screen.

The same pass removed v1 rules that no longer match any markup: the breadcrumb trail, the instrument card header, the progress meter, the “So far” trail, and the symbol-key disclosure. Two smoke assertions (a nested card border, and an unstyled slider) sat after a `return` and never ran. They run again.

Rubric rows 32, 33, and 35 all mention the picture and the fade. They stay separate. Row 32 is whether the idea stays with the picture. Row 33 is the craft of one rust action and an unsliced line. Row 35 is whether a phone can finish. Merging them would drop a guarantee to keep the point total tidy.

### Clean-slate verdict

v2 stays. The column is sound. The four-lens cycle had not found a better shell. It had found a knot in one mechanism: a fade that lived outside the sticky box, so height, scroll, and the fade kept correcting each other.

The alternatives from the v2 promotion were opened against the same three screens again:

| Alternative | Why it still loses |
| --- | --- |
| Scrollytelling | The gesture and the picture separate as the page moves. Cause and effect, and the sticky pairing on a phone, get worse. |
| Full-bleed canvas with floating controls | The controls cover the Bayes grid. The people are the data. Predictions and the equation need a second layer. |
| Puzzle-first dialogue | One question at a time is already how Predict works. Making that the whole page hides the live opening, the six-step path, and the equation the learner has just learned to read. |
| A return to two columns | This is the shell v2 beat. At 1024×600 the picture is the thing that loses. |

What changed inside v2: the fade is 16px of padding inside the sticky box, at every width. The picture height is one formula (`clamp(168px, calc(100vh - 400px), 360px)`), capped at about 240px up to 820px. A stage change scrolls to that height, then looks again on the next two frames so a wrapping line still leaves Check on screen. It no longer reads a fade that grows as you scroll. The 640px height query, the 820×700 query, and the second veil keyframe are gone.

One budget fact remains, and it is not a reason to change shells. At 1024×600 a three-band stack shares the picture’s height, so each band is shorter than a single canvas. Giving every band 80px and still showing Check does not fit in 600px. Turning the bands sideways would be a different figure, and it does not beat the studio on the other outcomes. On a phone the stack is as tall as its panels, because the screen is tall enough.

## Review prompt

Copy this prompt to run a round. Fill the bracketed lines. Leave the Lens 1 viewport rule as it stands even when the round is a later lens: if the change can move the first screen, those three sizes are inspected again, and both Lens 1 sub-checklists are scored.

```text
You are reviewing Ninti, the static harness in this repository.
Read harness/SPEC.md, harness/RUBRIC.md, harness/AUTHORING.md, and harness/PROCESS.md first.
Write English only.

Lens: [1, 2, 3, 4, or a new name]
Persona: [who you are while you read]
Round: [what this pass is trying to learn]

Viewports:
- If the lens is Lens 1, inspect PC and mobile, in this order, on the landing
  page and on every concept page. Screenshot the first screen at each size, then
  use the primary control, then read stages 1 and 2. The lens passes only when
  1280×720, 1024×600, and 390×844 have all been inspected and every cell in
  both sub-checklists passes.
    1. PC, desktop, 1280×720
    2. PC, compact laptop, 1024×600
    3. Mobile, phone, 390×844
- If the lens is later, use the viewport that persona section names, and repeat
  the three Lens 1 sizes whenever the change can move the first screen.

Lens 1 is two sub-checklists. Score A, then B. One failed cell fails the lens.
Do not stop after friction. Checklist B is part of the same pass.

Checklist A. Interaction Friction.

| Check                                                      | 1280×720 | 1024×600 | 390×844 |
| ---------------------------------------------------------- | -------- | -------- | ------- |
| Immediate interactive affordance above the fold           |          |          |         |
| Zero prose walls                                           |          |          |         |
| Zero nested scrolling                                      |          |          |         |
| Live initial state                                         |          |          |         |
| Single-step prediction flow                                |          |          |         |

On 390×844, "above the fold" means the canvas is in the first screen and the
primary control is directly under it, with no paragraph between them.

Checklist B. Jargon & Prerequisite Scaffolding.

| Check                                                      | 1280×720 | 1024×600 | 390×844 |
| ---------------------------------------------------------- | -------- | -------- | ------- |
| Everyday words before formal notation in early stages      |          |          |         |
| Stage-gated controls and readouts                          |          |          |         |
| Always-visible plain-word equation glosses                 |          |          |         |
| Takeaways of at most 12 words                              |          |          |         |
| Live canvas scenario setup before predictions              |          |          |         |

Step 1. Inspect the built pages in a browser.
Serve with `npm run serve` and open http://127.0.0.1:4173/ .
Use the controls. Record screenshots, what you touched, what the picture did,
and any console error. Do not review from source alone.

Step 2. Synthesize harness defects.
Separate a systemic harness issue from a one-off content tweak.
Rank each finding P0, P1, or P2, as harness/PROCESS.md defines those words.
Write the pass criteria before you change pixels.

Step 3. Upgrade the shared harness only.
Edit harness/, assets/, templates/concept/, and tools/.
Update SPEC.md, RUBRIC.md, the stylesheet, the runtime, the template,
and the automated checks together.
A concept page does not get its own CSS or a one-off DOM patch.

Step 4. Regenerate index.html and every concept page from that contract.

Step 5. Run `npm run verify`.
Every earlier lens’s checks and this lens’s new checks must pass,
with zero console errors, before merging to main.
```

## Clean-slate and subtraction prompt

Copy this prompt after a full four-lens cycle, or when a new concept is being forced into the current shell. It sits beside the lens prompt above. Fill the bracketed lines.

```text
You are reconsidering the base harness of Ninti, not polishing the current shell.
Read harness/SPEC.md and harness/PROCESS.md first. Write English only.
The cognitive outcomes are fixed. The v1 shell is a hypothesis.

Trigger: [after a full four-lens cycle, or the concept that no longer fits]
Representative concept: [Bayes, unless another idea is the one being bent]

Outcomes to protect, on 1280×720, 1024×600, and 390×844:
- Immediate interaction above the fold
- Everyday words before formal notation
- Cause and effect visibly paired, with a guess before the reveal
- No dead ends
- Touch ergonomics
- Zero console errors, English throughout, mathematics that matches the sentence

Subtraction review. Open the current site with `npm run serve`.
If half the chrome had to go (stepper, So far rail, breadcrumbs, symbol key,
closure card), what still causes the understanding, and what is accumulated
scaffolding? Is any concept distorted to fit the shared template?
Name each element you would cut, and the outcome that must survive the cut.

Clean slate. Set the current HTML, CSS, and six-stage shell aside.
Using only the outcomes and the representative concept, prototype 2 or 3
architectures that do not share a shell. Build at least two of:
- scrollytelling
- a full-bleed canvas with a few floating controls
- a puzzle-first dialogue in which the picture answers one question at a time

Compare them with the current harness in the browser, through all four lenses.
Lens 1 inspects 1280×720, 1024×600, and 390×844, and scores both sub-checklists.
Screenshot every first screen.
Promote a prototype to the next generation only when it beats v1 on the outcomes.
A tie keeps v1.

If you promote one:
- It becomes the single shared harness. Regenerate every public page from it.
- Keep or retarget every outcome check in tools/check.mjs and tools/smoke.mjs.
- Replace v1 mechanism checks in the same change, and mark the new ones with
  the new generation.
- Run `npm run verify`. Outcome checks and the new mechanism checks pass,
  with zero console errors, before merging to main.
```

## Where a round writes

| Path | Role |
| --- | --- |
| `harness/SPEC.md` | The contract |
| `harness/RUBRIC.md` | The score, including rows a checker cannot see |
| `harness/checklist.json` | The numbers and the layout viewports the checker reads |
| `harness/guide.html` | The short version, read in the browser |
| `harness/PROCESS.md` | This loop |
| `templates/concept/` | The page a new concept is copied from |
| `assets/css/ninti.css` | Shared presentation |
| `assets/js/ninti.js`, `draw.js`, `math.js`, `manifest.js`, `home.js` | Shared behavior |
| `index.html`, `concepts/<id>/` | Regenerated output |
| `tools/check.mjs`, `tools/smoke.mjs`, `tools/math.test.mjs` | The ratchet |

A page is ready for the next lens when `npm run verify` is green, the new lens’s pass line holds on the rendered site, and no outcome check was weakened to get there. A mechanism check changes only when a clean-slate round promotes a new shell.
