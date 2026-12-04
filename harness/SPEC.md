# Ninti specification

Ninti is a harness for interactive HTML pages that teach one mathematical idea at a time. A page is a static document. It runs from a file server or from GitHub Pages. It does not require a build step to be read.

The harness exists so a human author and an automated author produce the same kind of page: concrete first, one demand at a time, a picture the learner can change, symbols that point at that picture, and a prediction before the reveal.

Language of the repository is English. Mathematical symbols are part of English mathematical prose. Learner-facing text, comments, documentation, and interface copy stay in English.

Two kinds of rule sit in this file. The cognitive contract is the enduring part: a picture before the name, one demand at a time, a guess before the reveal. The layout contract and the page anatomy are the current shell. `PROCESS.md` says which is which. Outcome checks in `tools/check.mjs` and `tools/smoke.mjs` stay across a redesign. Mechanism checks are the current generation, and a clean-slate round may replace them when a new shell beats this one on the outcomes.

## Cognitive contract

These are design constraints, not slogans. A page that violates one of them is unfinished even if the mathematics is correct.

### Spend effort on the idea

John Sweller’s cognitive load theory splits effort into intrinsic load (the idea itself), extraneous load (effort caused by the presentation), and germane load (effort that builds a schema). The page may be intellectually hard. It may not be hard because the learner is hunting for the control, translating a new representation, or parsing a paragraph that restates the picture.

Consequences:

- One instrument per page. The narration changes. The object does not get replaced.
- Reveal controls when the stage needs them (`data-reveal`), rather than presenting the full cockpit on arrival.
- Say one thing, then let the picture say it again. A second paragraph that repeats the caption is extraneous.
- Keep numbers in the picture and in the sentence identical. If the grid rounds to whole people, the sentence uses those whole people.

### Show the action before the name

Bruner’s path runs from enactive to iconic to symbolic. Concreteness fading (Fyfe, McNeil, Son, Goldstone) is the same path with the concrete scaffold removed only after it has done its work. Mayer’s pre-training and segmenting principles say the names should arrive after the parts exist.

The six stages are that path:

| Stage | What the learner gets | What is still withheld |
| --- | --- | --- |
| `hook` | A concrete situation and one way to change it | Equations, symbolic terms, the theorem’s name used as a substitute for the idea |
| `intuition` | The mechanism, in words, on the same object | The formal line |
| `bridge` | Symbols as names for visible parts, linked by hover and focus | Unrelated machinery |
| `formal` | A statement a careful text would accept | Extra theorems |
| `predict` | At least two committed guesses, then the case | The answer showing before the guess |
| `transfer` | The same structure in a new story or preset | A new representation |

The hook panel and the intuition panel contain no element with class `eq` and no element with `data-term`. Equations live in one instrument slot, not in the narration. The bridge and formal stages point at that slot. They do not repeat it.

### Let the hand teach

Ben Shneiderman’s direct manipulation: the object is visible, actions are incremental and reversible, and the effect is immediate. A drag on the arrow, the spectrum, the window, or the population is the primary gesture. A labeled slider is the accessible twin of that gesture, not a lesser substitute the page apologizes for.

The picture updates on the frame of the input. Continuous motion uses `requestAnimationFrame`. Decorative autoplay does not start by itself. If the learner asks for playback, it runs. When the operating system requests reduced motion, playback stays paused and the scrubber remains.

### Point with both codes

Allan Paivio’s dual coding, and Mayer’s spatial-contiguity and signaling principles, require the words and the picture to be one system. A term in the equation and the part of the figure it names share `data-term`. Focusing or hovering either one sets the hot term. The figure reads `hotTerm()` and emphasizes that part. Color is a signal, and it is never the only signal: shape, position, or a written label carries the same distinction.

### Ask for a guess

Micki Chi’s ICAP framework ranks interactive and constructive work above passive reading. A prediction is a small constructive act. The form does not reveal the explanation until a choice is submitted. After the submission, the page says whether the guess matched, gives the reason in terms of the picture, and offers a control that sets the instrument to the revealing case. Being wrong is a normal outcome. The copy does not scold.

### Make the state readable

Every control has a visible label and a textual output. The canvas has an `aria-label` that a script refreshes when the state changes in a meaningful way, not on every animation frame. A polite live region (`data-live`) announces stage changes, committed predictions, and other discrete events. The announcement is a sentence, not a dump of coordinates.

Color contrast for text meets WCAG 2.2 AA on the paper background. Focus is visible for keyboard users. Hit targets are at least 40px on the controls the harness styles, and at least 44px on viewports up to 640px wide, including footer links, the concept switcher, the home mark, closure links, and range inputs. A `.btn` anchor is a flex box so that minimum applies. A range thumb is at least 28px on those viewports, with a 44px hit area. Range inputs use `touch-action: pan-y`, so a vertical swipe scrolls the page. The page has one `h1`, a skip link, `lang="en"`, and a viewport meta tag. Buttons declare a `type`. Scripts are local ES modules. Asset URLs are relative, so the site works both at a domain root and under a project path such as GitHub Pages.

## Layout contract

The page is for someone who will touch it and then leave. The first screen has to offer that touch.

### Home

The landing page is a row of concept cards, each with an inline SVG thumbnail, in the order of `assets/js/manifest.js`. The row is a navigation landmark named Explainers. Below 540px the row becomes one column so a card keeps a readable measure. A short title may sit above the cards. Each card leads with a plain-language question, then the concept name. A domain eyebrow carries the sequence number, and the first card wears “Start here”. The meta line is `Domain · level or prerequisite · ~N min`, and the minutes may differ by concept. Academic subject names do not lead the question. “How a page thinks” sits in the footer (`details[data-philosophy]`). Harness guide, specification, rubric, and the development process sit in a separate “For authors” row. The privacy note says progress stays in the browser. On a 1280×720 and a 1024×600 viewport, every card is fully above the fold. A card shows “Resume · {role}” or “Completed ✓” from `localStorage` key `ninti-progress` when this browser has opened that concept. Resume names the step (Notice, Explore, Name, Connect, Predict, Apply) and opens that step. Completed opens the concept from the start. The meta description repeats the page’s `h1` and does not use author vocabulary.

### Concept page

This is the v2 canvas-first studio. The v1 shell was a 5/7 split: a left column of breadcrumb, display title, six dual-line steps, a meter, a pull-quote, a second heading, and a paragraph, beside a card that also carried a title, a prompt, and a shrinking picture. That card’s height budget (`100dvh - 540px`) collapsed the picture to a strip at 1024×600. v2 puts the picture first, in one column, and deletes the chrome that did not teach.

The learner header is one bar: the Ninti mark (the way home; its accessible name says so), a kicker `Domain · short label`, the `h1`, and a concept switcher whose visible summary is the position, such as `1 of 5`, with a disclosure marker. The switcher’s accessible name says it lists the concepts. There is no second breadcrumb trail. The harness link does not sit in that header. The document `<title>` is the `h1` plus “ — Ninti”, and the `h1` is the manifest title. Learner-facing copy does not say harness, template, rubric, or a numbered stage. Those words stay in the author row and in `harness/`. A single lede sentence sits under the bar. It names the picture. It does not state the result the picture is about to show. The bar, the lede, the canvas, and `[data-primary]` fit in the first viewport together at 1024×600 and 1280×720. Directly under the canvas, `[data-plain]` is one everyday sentence for the current state. A `[data-success]` cue inside that line appears when the learner hits the hook’s discovery goal. The primary control (`[data-primary]`) is the next sibling after that line. The stage panel (`.narrative`) is the next sibling after that control: the six steps, the current takeaway, and the active question. The equation, the symbol line, readouts that grow, and later controls follow the stage. Revealing them cannot push the idea or the question off the screen. Manipulating the primary control changes the picture that is still on screen. The picture is sticky at every width, so it stays while the learner reads the stage. Its height is one formula, tall enough to read and short enough that the takeaway and the Check button still fit under it at 1024×600 and 1280×720. Up to 820px that same picture is capped at about 240px so the control stays in reach. A stack of panels uses the same cap on a desk. On a narrow screen each panel keeps its own minimum height, so a three-part figure is not crushed into one short frame. A paper fade is padding inside the sticky box, the same at every width. A line sliding under the picture dissolves, and the sentence under the picture starts below the fade. A stage change places the takeaway just under that box, with Check inside the viewport. The instrument is not a bordered card and does not scroll inside itself. The page scrolls. The equation is never clipped.

Stage 1 shows that primary control and at most two plain-English readouts. Extra presets, secondary sliders, and formal readouts use `data-from-stage` (visible from that stage on) or `data-stages` (visible only on the named stages). Rarely used controls, such as the raw entries of a 2×2 stretch, sit in a collapsed `details[data-more]` disclosure. Stage 1–2 readouts, tabs, and primary labels use everyday words: no Greek letters and no formal terms such as secant, posterior, epicycles, eigenvector, determinant, or matrix before stage 3. Stage tabs name a clear action. “Names” and “Rule” are not labels.

The six steps share one row (`grid-template-columns: repeat(6, …)`). The visible word is the role: Notice, Explore, Name, Connect, Predict, Apply. The accessible count says “Step N of 6”. The page’s topic stays in the button for assistive tech and is not a second printed line. A visited step shows a check. The selected step’s underline is ink, and it is the progress; there is no separate meter and no “So far” log. Rust stays on the one action, not on the step. Each stage opens with a pull-quote takeaway of at most 12 words (`p.takeaway`), then at most two short sentences, not counting the prediction forms. The stage `h2` is the accessible name of the panel and is not a second headline on screen. Each stage also has one learned finding (`[data-finding]`), an insight rather than an instruction, kept for the author and the checker. The transfer takeaway is a “Try it yourself” goal, and the stage ends with a one-sentence recap (`[data-recap]`) and a closure (`[data-closure]`): the line “You finished this explainer.”, a one-sentence synthesis, and the way onward. When the next concept is later in the manifest, the primary link is `Next: <title>`. When that next concept wraps to an earlier one, All explainers is the primary link and the wrapped concept is `Start again: <title>`. Two or three Related links sit beside them. Replay says “Replay from the start” and returns to the first step. A one-line symbol definition (`[data-symbol-key]`) sits in the instrument, directly under the equation, from stage 3 on. It is not a disclosure and it does not repeat the gloss chips as a bullet list. Bayes defines H and D and shows `P(H|D)` beside `P(D)`. Changing stage, including Next, Previous, a step, and Replay, brings the current takeaway — and, on Predict, the question and its Check button — back under the picture. The picture stays on screen. Dragged canvases use `touch-action: none`; canvases without a pointer drag use `pan-y`. Bands drawn in one canvas, such as the crowd, the sample, and the pile of averages, use `fitBands` so the last caption stays inside a short frame. A dense picker such as the twelve circle sizes wraps to six columns on a narrow screen.

### One question, then the next

Predict challenges sit in `[data-predict-stepper]`. Only one `[data-predict]` form is visible. Previous and next question buttons move through the rest. When a question becomes active, its `setup` scenario puts the canvas into the picture the question asks about, before the learner guesses. **Check** locks the guess. **Show me** then sets the revealing case. The cue in `[data-action-cue]` names the button that is actually on screen, and it sits in that button’s row. The instrument prompt does not say “press Show me” while Check is the action. Locking a guess, and the Show me button, both call that question’s `reveal` scenario. The explanation is one sentence that starts with “Because”. Stems stay in words the page has already made visible. The canvas frame gains `is-revealing`, and `paintReveal` washes the picture for a moment so the widget answers instead of sitting still. Do not repeat a control’s label in the prompt or the stage heading. A readout and its slider do not share one label with two precisions.

### Opening state and affordances

The widget opens on a populated picture. An empty placeholder, a blank histogram, or a control that does nothing visible is unfinished. Draggable canvases use `canvas-frame.is-drag` (grab cursor) and draw `grabHandle` on the point that moves. The grip is at least 22px across so the hit target is comfortable. `[data-hint]` is a first-load chip in normal flow inside the primary control, never floated over the slider or the card edge, with a pulse until the first gesture. Equation terms are visibly pressable (tint, underline, pointer). `[data-hover-hint]` says “Tap or hover a word” until the first hover, focus, or tap. Readout labels, stage tabs, hint chips, gloss chips, and the header kicker are at least 13px. Canvas labels stay at least 11px. Bar labels, including the flag bar, stay on the pixel grid and do not cover one another.

### One equation

`[data-eq-slot]` is the only place an `.eq` may appear. It holds a bridge equation (`data-eq="bridge"`) and a formal equation (`data-eq="formal"`). The runtime shows the latest one the learner has reached, immediately after the current stage. The narration does not carry a second copy. Each linked symbol carries `data-gloss` in everyday words. The runtime shows that gloss on the symbol itself, visible without hovering, and both hover and tap light the matching part of the picture. A glyph the learner can see — a sum, a root, a sine — is part of a glossed symbol. Punctuation such as `=`, `+`, and parentheses is not. A core equation stays within the symbols the learner has manipulated (at most six). Optional machinery, such as a trace-determinant quadratic or a square-wave `4/πn` rule, goes in a collapsed `details[data-deeper]` labeled “Go deeper”.

### Crisp labels

`setupCanvas` sizes the backing store from `devicePixelRatio` (capped at 2) and maps it onto the CSS box with a matching scale. `haloText` snaps to that pixel grid, keeps the label inside the canvas, and draws a flat plate behind the glyphs instead of a thick stroke.

## Page anatomy

```text
body[data-ninti="concept"][data-concept="id"]
  header.topbar[data-breadcrumb]
    a.brand                         (Ninti, links home)
    div.title-lockup
      p.kicker                      (Domain · short label)
      h1
    details[data-concept-switcher]  (summary is “1 of 5”)
  main#main
    p.lede                          (one sentence)
    div.shell                       (one column; the picture is first)
      div#instrument.instrument
        canvas frame or .stack      (sticky, so the picture stays with the stage)
        [data-plain]                (one everyday sentence, with [data-success])
        [data-primary]              (the single stage-1 control, immediately under that line)
        div.narrative               (next sibling: steps, takeaway, and the active question)
          nav[data-stage-nav]
            div.tablist
              button[data-stage-tab="hook|intuition|bridge|formal|predict|transfer"]
          section[data-stage="…"]   (takeaway, then at most two short sentences)
          div[data-predict-stepper] (inside the predict section, one form visible)
          button[data-stage-prev]
          button[data-stage-next]
        [data-eq-slot]              (after the stage, so it cannot bury the question)
          .eq[data-eq="bridge"]
          .eq[data-eq="formal"]
        p[data-symbol-key]          (one line, from stage 3; not a disclosure)
        secondary controls, gated with data-from-stage or data-stages
        details[data-more] / details[data-deeper] when a control or formula is optional
  [data-live]
  script type="module" src="./main.js"
```

Home anatomy puts `[data-concept-grid]` of `[data-concept-card]` links, each with an `svg` thumbnail, before `[data-philosophy]`.

Stages that are not the hook start with the `hidden` attribute so a reader without JavaScript, and the first paint, see the hook. A `noscript` style may reveal every stage for reading. The runtime then shows one stage and moves the hash (`#intuition`) without adding history entries on every click. Prediction forms after the first also start `hidden`.

`data-reveal="intuition"` hides an element until the learner has reached that stage or a later one. Use it for controls and for the equation that would spoil the hook. Do not use it to hide the only accessible path to a state the learner is being asked to reach.

## Runtime

`assets/js/ninti.js` is the page runtime. Pages call `start(setup)`. Inside `setup`, register listeners, then bind controls. `start` calls `initPage` after `setup` returns, so stage listeners are already attached.

| Export | Role |
| --- | --- |
| `start(setup)` | Run setup, then the stage controller, then a redraw when fonts are ready |
| `setupCanvas(canvas, draw)` | Size to the CSS box, cap device pixel ratio at 2, redraw on resize and on stage changes. `draw(ctx, { w, h, dpr })` uses CSS pixels |
| `bindRange(input, { format, onInput })` | Keep a slider and its `output[for=id]` together |
| `onHotTerm(fn)` / `hotTerm()` | Subscribe to the linked term |
| `currentStage()` / `stageReached(name)` | Read the narration position |
| `frameLoop(fn)` | `requestAnimationFrame` with `dt` in seconds. Skips work while the tab is hidden |
| `announce(message)` | Write to `[data-live]` |
| `prefersReducedMotion()` | The operating-system motion preference |
| `fmt` / `fmtPct` | Learner-facing numbers |
| `ink` | Canvas colors aligned with the CSS tokens |
| `onScenario(id, { setup, reveal })` | Run `setup` when that prediction becomes active, and `reveal` when the guess locks or Show me is pressed |
| `markSuccess(on, label)` | Show or hide the hook’s “You got it” cue |
| `revealState()` | The active guess or apply pulse, if any |
| `paintReveal(ctx, w, h)` | Draw the reveal wash. Every concept `draw` calls it |

`assets/js/math.js` is pure and covered by `node --test`. Put a formula there when a page and a test should share it. `assets/js/draw.js` holds arrowheads, pixel-snapped labels, grab handles, and clipped lines.

A page script calls `onHotTerm` and redraws. The structural checker requires that call, because a term that does not move the picture is only styled text.

## Visual system

The surface is warm paper (`--paper`) and ink (`--ink`). Teal (`--teal`) is the primary data color. Rust (`--accent`) is the contrast data color and the single primary action: one rust button on screen. On Predict that button is Check, then Show me, then Next question. Continue takes it after the last reveal. An instrument action such as Play or Draw one takes it when the picture has one, and the closure’s Next link is rust only when nothing else is. Kickers, hint dots, and domain labels stay quiet (`--soft`). The takeaway keeps its rust rule. The slider keeps its accent fill. The selected step is ink. Fraunces carries titles, pull-quotes, and equations. The home `h1` uses `clamp(2rem, 4vw, 3rem)`. On a concept page the title is a step above the takeaway, and the lede is body size. Source Sans 3 carries interface text at 17px on a 1.55 line. Stage prose stays within a 40rem measure under the full-bleed picture. Nothing the learner reads is under 13px. JetBrains Mono is reserved for numeric readouts, with `tabular-nums`. Term underlines use `--teal`, `--blue`, `--accent`, `--gold`, `--violet`, and `--green` through the classes `t-teal`, `t-blue`, `t-accent`, `t-gold`, `t-violet`, and `t-green`, and each gloss sits on its symbol. The picture sits on the paper. It is not wrapped in a second card. When the picture sticks, a paper fade inside its box separates it from text scrolling underneath, so the copy is not sliced on a hairline. Sliders, the step rail, segmented controls, and the prediction form are shared components. Do not add a second theme or a page-specific stylesheet.

Landing cards are an equal-height row. Each thumbnail is 16:9 in the shared palette, then the question, then the name and the meta line. “Start here” is the one rust mark on that page.

Figures are calm: a curve, the object the learner is dragging, and one comparison. Grid lines are hairlines at about 12% ink. Chartjunk, gradients used as decoration, and a legend that repeats every color without a noun are extraneous load. Canvas helpers (`layout`, `drawLabel`, `drawAxis`, `drawArrow`) read the same CSS tokens and keep labels inside the frame. Canvas type stays at least 11px.

## Content style

- Second person, present tense, short sentences. A stage is at most two of them.
- The landing page leads with the explainers. The philosophy is a disclosure underneath.
- Name the object in the picture (“the flag bar”, “the red arrow”) before the symbol.
- When a number is on screen, the sentence uses that number.
- State the theorem in a form a mathematician would recognize, including its hypotheses. The central limit theorem needs independent draws and finite variance. A rotation has no real eigenvector. Say so.
- A prediction’s wrong branch tells the learner what to look at. It does not merely say “try again”.
- The transfer stage changes the story and keeps the structure.

## Files for a new concept

```text
concepts/<id>/index.html
concepts/<id>/main.js
```

Register `<id>` in `assets/js/manifest.js` (slug, title, domain, order, level, minutes, next, related, synthesis, topics) and keep `harness/checklist.json` in that same order. Add the card on `index.html` from the manifest, and add a link on `harness/guide.html`. Paths to shared assets are relative (`../../assets/...`).

Copy `templates/concept/` as the starting point. The template already has the six stages, a linked term, two predictions, a slider, a canvas, and a live region.

## Verification

```bash
npm install
npm run verify
```

- `npm run check` is the structural, accessibility, and harness checker.
- `npm test` is the mathematical unit tests.
- `npm run smoke` serves the site and drives Chrome through every public page. It checks the layout contract at 1280×720 and 1024×600: cards above the fold, canvas and primary control together in the first viewport, no nested scroll in the instrument, six steps on one row, one prediction visible, the live equation inside the instrument, a reveal pulse, a canvas sized for `devicePixelRatio`, and zero console errors. At 390×844 it also checks for horizontal overflow, a single-column landing grid, 44px touch targets (including the home mark, prediction choices, and the closure link), readout dividers only between visible cells, the symbol line under the equation, a stage change that brings the picture back, a Check button that is fully on screen, a plain sentence that starts below the picture, slider `touch-action: pan-y`, and stacked panels tall enough to read.

`npm run serve` starts a zero-dependency static server for reading the pages. Open `http://127.0.0.1:4173/`.

A page is done when the checker and the smoke test pass, the mathematics in the picture matches the mathematics in the sentence, and a person can complete the hook without being shown the formula.
