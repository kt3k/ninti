# Improving the harness

This is the development harness: the repeatable way a review changes Ninti. `SPEC.md` is the contract a page must meet. `RUBRIC.md` is the score. `AUTHORING.md` is the order of work for a new concept. This file is the order of work for changing the harness itself.

The first five lenses landed in pull requests #3 through #7. Each one inspected the rendered pages, wrote the lesson into the shared harness, regenerated every public page, and left automated checks behind so the next lens could not undo it. A later lens uses the same loop.

Language of the repository is English. Reviews, prompts, commits, and the pages they produce stay in English.

## The harness-first rule

Four invariants hold on every round. A review that breaks one of them is not finished.

1. **Look at the rendered page.** The round opens the built site in a browser and uses it. Screenshots of the first screen, and a pass through the live controls, are the evidence. Reading `main.js` is not a review.
2. **Change the shared harness.** A fix lands in `harness/`, `assets/`, `templates/concept/`, or `tools/`. The concept pages are output. They do not grow a private stylesheet, a one-off rule, or a DOM patch that the template would not also grow.
3. **Regenerate every public page.** `index.html` and every concept page are rewritten from the updated template and the shared assets. The noscript rule that reveals stages is the only `<style>` block a page may carry.
4. **Ratchet the lesson.** A qualitative finding becomes an assertion in `npm run check`, `npm test`, or `npm run smoke` before the round merges. `npm run verify` runs all three. A later round inherits the earlier lenses’ checks and must leave them green, with zero console errors.

A defect that appears on two pages, or that the next concept copied from `templates/concept/` would inherit, is a harness defect. A misspelled word on one stage is copy. If a second page would need the same sentence, the sentence belongs in the template and the checker.

## One round

Run the lenses in order. Finish a lens, merge it, then start the next. Each lens assumes the previous checks are already in `npm run verify`.

### 1. Inspect the live pages through one lens

Serve the site (`npm run serve`) and open `http://127.0.0.1:4173/`. Walk the landing page and every concept page as the persona for this lens. Use the viewport that persona actually has, and capture a screenshot of the first screen before you scroll.

The viewports the suite already knows are:

| Name | Size | Where it lives |
| --- | --- | --- |
| `laptop` | 1280×720 | `layoutViewports` in `harness/checklist.json` |
| `short` | 1024×600 | `layoutViewports` in `harness/checklist.json` |
| phone | 390×844 | the mobile pass in `tools/smoke.mjs` |

Lens 1 uses all three. The section for that lens says so, and the review prompt repeats it. A later lens names the size it is judging, and it rechecks these three when a change can move the first screen.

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
- `tools/check.mjs` and `tools/smoke.mjs` assert it. Mathematical facts go in `assets/js/math.js` and `tools/math.test.mjs`.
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

1. **Engagement first, on a desk and on a phone.** A bored person who never touches the page learns nothing. Lens 1 makes the first screen touchable at 1280×720, 1024×600, and 390×844. The phone is part of this lens. Leaving it for Lens 5 would ship a first screen that only works on a desk.
2. **Words second.** Lens 2 gives that touch a novice vocabulary and withholds the rest of the cockpit. Scaffolding comes before visual polish, so the designer is not decorating jargon.
3. **Craft third.** Lens 3 sets type, the 5/7 shell, one card, one accent, and the shared canvas helpers. The anatomy is stable, so the visual system is applied once.
4. **Structure fourth.** Lens 4 gives the set of pages one manifest, one set of stage roles, and a real ending. Wayfinding uses roles the visual system already knows how to draw.
5. **Touch fit last.** Lens 5 finishes 390×844 as a touch interface: 44px targets, a sticky canvas paired with its slider, fluid equations, scroll restoration. Lens 1 already required the phone to be engaging. Lens 5 applies the touch rules to components whose names and roles are no longer moving.

Lens 1’s phone question is “can you start?”. Lens 5’s phone question is “can you finish comfortably?”. Both are required. They are not the same pass.

## Lens 1 — Low-attention, easily bored

The reader will touch the page and then leave. The first screen has to offer that touch. A prose wall, a card that scrolls inside the page, or a widget that opens blank fails the lens on a desk and on a phone alike.

### Viewports

Inspect all three sizes, in this order, on the landing page and on every concept page. Screenshot the first screen at each size, then use the primary control. All three sizes are required.

| Size | Form factor | What Lens 1 asks there |
| --- | --- | --- |
| 1280×720 | Desktop | The concept cards, and on a concept page the canvas together with `[data-primary]`, sit in the first screen. |
| 1024×600 | Compact laptop | The same first screen still fits when the height is tight. |
| 390×844 | Phone | The picture is in the first screen. The primary control is the next thing under it. No paragraph stands between them, and the instrument does not trap scroll. |

On the phone, “above the fold” means the canvas is in the opening view and `[data-primary]` sits directly under it. The sticky canvas keeps the picture on screen while that control is used. The learner does not scroll through copy to find either one.

These three sizes are the Lens 1 viewport specification. Later lenses may look harder at one of them. None of them may drop a size from this list.

### Checklist

Score every row at every viewport. One failed cell fails the lens.

| Check | 1280×720 | 1024×600 | 390×844 |
| --- | --- | --- | --- |
| An interactive affordance is above the fold | Required | Required | Required |
| No prose wall before the picture | Required | Required | Required |
| No nested scrolling inside the instrument | Required | Required | Required |
| One prediction is visible, then the next | Required | Required | Required |
| The canvas opens on a populated picture | Required | Required | Required |

### Pass

- Landing cards are fully above the fold at 1280×720 and 1024×600. At 390×844 the landing is a single column, and the first card is on screen with no philosophy essay in front of it.
- On every concept page, at all three sizes, the canvas and `[data-primary]` are the opening interaction: together in the first viewport on the laptop sizes, and as a sticky picture with the control immediately under it on the phone.
- The hook shows that primary control and a populated picture. Hint chips sit in normal flow.
- One `[data-predict]` form is visible. Locking a guess runs `paintReveal` on the widget that is already on screen.
- The console stays empty at every size.

### What this lens encodes

Pull request #3 wrote the engagement contract into the harness and regenerated every page. Rubric rows 18–25 are the score.

- Thumbnail cards precede `details[data-philosophy]`.
- `[data-primary]` is the sibling under the plain-language line. Smoke checks that pair at `laptop` and `short`.
- The instrument fits the viewport and does not set `overflow: auto`. The equation is not clipped.
- Six stage tabs share one row, with `[data-stage-meter]`.
- A stage is at most two short sentences.
- `[data-predict-stepper]` shows one question.
- `[data-eq-slot]` is the only place an `.eq` may live.
- The opening draw is populated. Drags use `grabHandle`. Terms are visibly pressable. `setupCanvas` follows `devicePixelRatio`, capped at 2.

The phone rows in the checklist are part of this lens, including on the first round. A miss found at 390×844 is fixed in the shared harness and added to the 390×844 smoke pass before merge. Touch targets, sticky pairing, and `clamp()` stay with Lens 5. Whether a learner can start on a phone stays with Lens 1.

## Lens 2 — Low-attention, and new to the mathematics

The same reader, with no vocabulary for the field. Everyday words come before jargon. The cockpit arrives when the stage needs it.

### Viewports

Read stages 1 and 2 at 1280×720 and 1024×600, where labels, readouts, and the equation gloss are large enough to judge. Recheck 390×844 so a newly revealed control does not push the picture off the first screen that Lens 1 just cleared.

### Pass

- Stage 1–2 tabs, readouts, and the primary label use everyday words. No Greek letters and no formal terms (secant, posterior, epicycles, eigenvector, determinant, matrix) before stage 3.
- Stage 1 shows one primary control and at most two readouts. Everything else uses `data-from-stage` or `data-stages`. Rare controls sit in `details[data-more]`.
- Every core symbol has `data-gloss` in at most eight everyday words, visible without hovering. Tap or hover lights the picture.
- Every stage opens with `p.takeaway` of at most 12 words, then at most two sentences.
- The active prediction’s `setup` scenario paints the case before the guess. **Show me** reveals it. The explanation is one sentence that starts with “Because”.
- The landing card leads with the question, then the concept name, with a domain, a level, and that concept’s own minute cue.

### What this lens encodes

Pull request #4. Rubric rows 26–31. `onScenario`, `markSuccess`, `[data-plain]`, `[data-success]`, and `details[data-deeper]` for optional machinery. The checker rejects early jargon, a long gloss, a takeaway past 12 words, a stage-1 cockpit, and a Because line that is missing or longer than one sentence.

## Lens 3 — Visual and interaction design

The page should look like one editorial object. Hierarchy, alignment, and a single accent do the work that extra boxes and extra colors would fake.

### Viewports

Judge the craft at 1280×720 and 1024×600, where the 5/7 shell is on screen. Both sit above the 900px breakpoint that stacks the shell.

### Pass

- Display headings use `clamp(2rem, 4vw, 3rem)`. Body text stays 17px on a 1.55 line. Takeaways read as serif pull-quotes with a rust rule. JetBrains Mono is reserved for numeric readouts, with `tabular-nums`. Labels, tabs, chips, and glosses stay at least 13px.
- The concept shell is `minmax(0, 5fr) minmax(0, 7fr)` inside a container 1120–1200px wide. The “So far” trail fills the narrative column as stages advance.
- The instrument is the only bordered surface. The canvas is full-bleed on the paper tint. Readouts are a hairline stat row. A card does not sit inside a card.
- Rust (`--accent`) is the single primary action. Equation terms use colored underlines, and the gloss is always visible. Sliders are custom-styled: accent fill, focus halo, label left, tabular value right.
- `drawLabel`, `drawAxis`, `drawArrow`, and `layout` read the CSS tokens. Grid lines are hairlines at about 12% ink. Labels stay inside the frame.
- The landing page is an equal-height editorial grid. Each card is a 16:9 thumbnail in the shared palette, the question, then the name and the meta line.

### What this lens encodes

Pull request #5. The checker requires the fluid display size, the 5/7 split, the container width, `appearance: none` sliders, `--pct`, `tabular-nums`, and the pull-quote rule. It rejects a second stylesheet. Smoke rejects a nested card border, an unstyled slider, a second rust primary button, and type under 13px.

## Lens 4 — Information architecture

The learner always knows where they are, what this stage is for, and where to go when the page ends. Authors and learners do not share a header.

### Viewports

Read the landing sequence, the learner header, and Stage 6 at 1280×720. The same structure is present at 1024×600 and 390×844. Smoke’s information pass uses 1280×720.

### Pass

- `assets/js/manifest.js` is the only list of concepts: slug, domain, order, level, minutes, next, related, synthesis, and stage topics. Landing order, breadcrumbs, the concept switcher, and Stage 6 links are generated from it and checked against it.
- The learner header is `Ninti › Domain › Title`, a position such as `1 of 5`, and a concept switcher. The word Harness is not in that header.
- Stage tabs use one role set: Notice, Explore, Name, Connect, Predict, Apply. The page’s topic sits under the role. A visited stage shows a check.
- Each stage has one `[data-finding]`, an insight rather than an instruction. `[data-trail]` links back to those findings. On the last stage the trail gives way to `[data-closure]`: the synthesis, **Next**, related concepts, All explainers, and Replay from Stage 1.
- **Check** locks the guess. **Show me** reveals it. The cue in `[data-action-cue]` names the button that is on screen and sits in that button’s row. A control’s label is not repeated in the prompt or the heading.
- `[data-symbol-key]` sits in the instrument, directly under the equation, from stage 3 on.
- Landing cards follow the manifest. The first card wears “Start here”. The meta line is `Domain · level · ~N min`. Progress stored in this browser shows “Resume stage N” or “Completed ✓”, and the note says “Progress stays in your browser; nothing is sent.”
- Guide, specification, rubric, and this process sit in the footer row `[data-for-authors]`, apart from the learner note.

### What this lens encodes

Pull request #6. `assets/js/manifest.js`, `assets/js/home.js`, and the information-architecture checks in `tools/check.mjs`: manifest order, closure, breadcrumb, switcher, stage roles, non-imperative findings, the symbol key’s position, and the author row. Smoke checks local progress, Stage 6’s next and replay links, and a learner header with no Harness link.

## Lens 5 — Mobile touch

The phone already survived Lens 1’s engagement pass. This lens makes the same page comfortable to operate at 390×844.

### Viewports

390×844, with touch. Recheck 1280×720 and 1024×600 after the stylesheet changes so a touch rule does not crush the desk layout. Lens 1’s three-size checklist still has to pass.

### Pass

- Buttons, the concept switcher, stage choices, closure links, footer links, and range inputs have a target at least 44px tall. Slider thumbs are 28px inside that hit area.
- Below 540px the landing grid is one column. Titles keep a readable measure, and the last card is not an orphan beside an empty cell.
- Hidden readout cells are `display: none`. Hairlines are drawn only between cells that are visible. No stray empty stat cell.
- Up to 820px the canvas stays sticky, short, and on a paper backdrop, so a slider below it does not scroll the picture away. The concept switcher stacks above that canvas.
- Equation type uses `clamp()` and stays inside the card. Gloss chips wrap in a tidy grid, and on a phone each chip is a 44px target. The symbol key sits in the instrument, directly under the equation.
- Next, Previous, a stage tab, a So-far link, and Replay scroll the stepper back into view when the page has moved past it.
- A dense picker, such as Fourier’s twelve circle sizes, wraps to two rows of six. Dragged canvases use `touch-action: none`. Canvases without a pointer drag use `pan-y`.
- The console stays empty. There is no horizontal overflow.

### What this lens encodes

Pull request #7. The stylesheet carries the 44px floor, the single-column landing grid, the sticky phone canvas, `touch-action`, and the fluid equation size. Smoke at 390×844 rejects horizontal overflow, a multi-column landing grid, a short target, a stray readout divider, a symbol key left below the stage buttons, and a stage change that leaves the learner mid-page.

## A later lens

Lens 6 and after use the same five steps and the same harness-first rule. Name the persona, name the viewport, write the pass criteria, then change the shared harness. Add the new assertions beside the ones already in `npm run verify`. A new lens that needs an earlier check relaxed has not found a fix yet.

A few lenses that fit this loop when someone is ready to run them:

| Lens | What the reviewer does | What the ratchet would gain |
| --- | --- | --- |
| Accessibility, screen reader, keyboard only | Complete a concept from the skip link, with a keyboard and with a screen reader, at 1280×720 and 390×844. | Focus order, name, and role checks beyond the current floor. A smoke path that tabs through a prediction and hears `[data-live]`. |
| Print and offline | Print a concept, and load the site with the network blocked after the first response. | The print rules in `ninti.css` asserted against a real page. The existing ban on remote scripts extended to fonts and images a reviewer can still see requested. |
| Localization | Read every learner string against one locale contract. The repository is English today, and the checker rejects a non-English script. | Strings that today are copied per page move into the manifest or the template, with a check that a new concept cannot invent a second wording for a shared control. |
| Educator, classroom | Project a page, reset progress, and see whether a room can finish in the minutes the card promises. | A visible reset for `ninti-progress`, and a rubric row for whether the minute cue matches a full pass. |

Write the pass line into `SPEC.md` and `RUBRIC.md` in the same round that writes the check. Then regenerate the pages.

## Review prompt

Copy this prompt to run a round. Fill the bracketed lines. Leave the Lens 1 viewport rule as it stands even when the round is a later lens: if the change can move the first screen, those three sizes are inspected again.

```text
You are reviewing Ninti, the static harness in this repository.
Read harness/SPEC.md, harness/RUBRIC.md, harness/AUTHORING.md, and harness/PROCESS.md first.
Write English only.

Lens: [1, 2, 3, 4, 5, or a new name]
Persona: [who you are while you read]
Round: [what this pass is trying to learn]

Viewports:
- If the lens is Lens 1, inspect all three sizes, in this order, on the landing
  page and on every concept page. Screenshot the first screen at each size, then
  use the primary control. The lens passes only when 1280×720, 1024×600,
  and 390×844 have all been inspected and every checklist cell passes.
    1. Desktop, 1280×720
    2. Compact laptop, 1024×600
    3. Phone, 390×844
- If the lens is later, use the viewport that persona section names, and repeat
  the three Lens 1 sizes whenever the change can move the first screen.

Lens 1 checklist. Score every cell pass or fail. One failed cell fails the lens.

| Check                                              | 1280×720 | 1024×600 | 390×844 |
| -------------------------------------------------- | -------- | -------- | ------- |
| Immediate interactive affordance above the fold   |          |          |         |
| Zero prose walls before the picture                |          |          |         |
| Zero nested scrolling inside the instrument        |          |          |         |
| One prediction visible, then the next              |          |          |         |
| Opening picture already populated                  |          |          |         |

On 390×844, "above the fold" means the canvas is in the first screen and the
primary control is directly under it, with no paragraph between them.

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

A page is ready for the next lens when `npm run verify` is green, the new lens’s pass line holds on the rendered site, and no earlier lens’s check was weakened to get there.
