# Ninti specification

Ninti is a harness for interactive HTML pages that teach one mathematical idea at a time. A page is a static document. It runs from a file server or from GitHub Pages. It does not require a build step to be read.

The harness exists so a human author and an automated author produce the same kind of page: concrete first, one demand at a time, a picture the learner can change, symbols that point at that picture, and a prediction before the reveal.

Language of the repository is English. Mathematical symbols are part of English mathematical prose. Learner-facing text, comments, documentation, and interface copy stay in English.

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

The hook panel and the intuition panel contain no element with class `eq` and no element with `data-term`. The bridge and formal panels each contain an equation.

### Let the hand teach

Ben Shneiderman’s direct manipulation: the object is visible, actions are incremental and reversible, and the effect is immediate. A drag on the arrow, the spectrum, the window, or the population is the primary gesture. A labeled slider is the accessible twin of that gesture, not a lesser substitute the page apologizes for.

The picture updates on the frame of the input. Continuous motion uses `requestAnimationFrame`. Decorative autoplay does not start by itself. If the learner asks for playback, it runs. When the operating system requests reduced motion, playback stays paused and the scrubber remains.

### Point with both codes

Allan Paivio’s dual coding, and Mayer’s spatial-contiguity and signaling principles, require the words and the picture to be one system. A term in the equation and the part of the figure it names share `data-term`. Focusing or hovering either one sets the hot term. The figure reads `hotTerm()` and emphasizes that part. Color is a signal, and it is never the only signal: shape, position, or a written label carries the same distinction.

### Ask for a guess

Micki Chi’s ICAP framework ranks interactive and constructive work above passive reading. A prediction is a small constructive act. The form does not reveal the explanation until a choice is submitted. After the submission, the page says whether the guess matched, gives the reason in terms of the picture, and offers a control that sets the instrument to the revealing case. Being wrong is a normal outcome. The copy does not scold.

### Make the state readable

Every control has a visible label and a textual output. The canvas has an `aria-label` that a script refreshes when the state changes in a meaningful way, not on every animation frame. A polite live region (`data-live`) announces stage changes, committed predictions, and other discrete events. The announcement is a sentence, not a dump of coordinates.

Color contrast for text meets WCAG 2.2 AA on the paper background. Focus is visible for keyboard users. Hit targets are at least 40px on the controls the harness styles. The page has one `h1`, a skip link, `lang="en"`, and a viewport meta tag. Buttons declare a `type`. Scripts are local ES modules. Asset URLs are relative, so the site works both at a domain root and under a project path such as GitHub Pages.

## Page anatomy

```text
body[data-ninti="concept"][data-concept="id"]
  header.topbar
  main#main
    header.page-intro
      p.kicker
      h1
      p.lede
    div.shell
      div.narrative
        nav[data-stage-nav]
          button[data-stage-tab="hook|intuition|bridge|formal|predict|transfer"]
        section[data-stage="…"]
        button[data-stage-prev]
        button[data-stage-next]
      div#instrument.instrument
        canvas[aria-label]
        controls, some [data-reveal="stage"]
        .eq[data-reveal="bridge"] with button.term[data-term]
  [data-live]
  script type="module" src="./main.js"
```

Stages that are not the hook start with the `hidden` attribute so a reader without JavaScript, and the first paint, see the hook. A `noscript` style may reveal every stage for reading. The runtime then shows one stage and moves the hash (`#intuition`) without adding history entries on every click.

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

`assets/js/math.js` is pure and covered by `node --test`. Put a formula there when a page and a test should share it. `assets/js/draw.js` holds arrowheads, haloed labels, and clipped lines.

A page script calls `onHotTerm` and redraws. The structural checker requires that call, because a term that does not move the picture is only styled text.

## Visual system

The surface is warm paper (`--paper`) and ink (`--ink`), with one vermilion accent. Fraunces carries titles and equations. Source Sans 3 carries interface text. JetBrains Mono carries readouts. Term colors are the tokens `--teal`, `--blue`, `--accent-deep`, `--gold`, `--violet`, and `--green`, applied with the classes `t-teal`, `t-blue`, `t-accent`, `t-gold`, `t-violet`, and `t-green`.

Do not invent a second theme inside a concept page. A page may add a short `<style>` only for a term color that the shared classes do not cover, and it should not.

Figures are calm: a curve, the object the learner is dragging, and one comparison. Grid lines are quiet. Chartjunk, gradients used as decoration, and a legend that repeats every color without a noun are extraneous load.

## Content style

- Second person, present tense, short sentences.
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

Register `<id>` in `harness/checklist.json`, add a row on `index.html`, and add a link on `harness/guide.html`. Paths to shared assets are relative (`../../assets/...`).

Copy `templates/concept/` as the starting point. The template already has the six stages, a linked term, two predictions, a slider, a canvas, and a live region.

## Verification

```bash
npm install
npm run verify
```

- `npm run check` is the structural, accessibility, and harness checker.
- `npm test` is the mathematical unit tests.
- `npm run smoke` serves the site and drives Chrome through every public page.

`npm run serve` starts a zero-dependency static server for reading the pages. Open `http://127.0.0.1:4173/`.

A page is done when the checker and the smoke test pass, the mathematics in the picture matches the mathematics in the sentence, and a person can complete the hook without being shown the formula.
