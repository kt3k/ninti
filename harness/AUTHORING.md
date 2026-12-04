# Authoring a Ninti page

Use this when you are adding a concept, whether you are a person or an agent. The specification in `SPEC.md` is the contract. This file is the order of work. To change the harness after a review, follow `PROCESS.md`.

## 1. Pick one idea

One sentence, with its hypotheses. If the sentence needs two pictures that do not share a state, it is two pages.

Write the sentence in ordinary English first. Then write the symbolic line you will be allowed to show at the bridge. If you cannot point at each symbol in the future picture, the symbol does not belong on the page.

## 2. Copy the template

```bash
cp -R templates/concept concepts/<id>
```

`<id>` is lowercase and matches the folder name, `data-concept`, and an entry in `harness/checklist.json`.

In `concepts/<id>/index.html`:

- Set `data-concept`, the kicker, the `h1`, and the lede. The document title is the `h1` plus “ — Ninti”, and the `h1` is the manifest title. The meta description repeats that title.
- Keep the six roles Notice, Explore, Name, Connect, Predict, Apply, and put the page’s topic in `.stage-topic`. Do not use “Names”, “Rule”, or “State” as the whole tab. Keep the `data-stage-tab` values.
- Start every stage with `p.takeaway` of at most 12 words, then at most two short sentences, and add one declarative `[data-finding]` sentence. The finding is an insight, not an instruction. The transfer takeaway begins “Try it yourself”, and the stage ends with `[data-recap]` holding one sentence plus `[data-closure]`: “You finished this explainer.”, the manifest synthesis, Next (or Start again when the manifest next wraps to an earlier concept, with All explainers as the primary link), Related, All explainers, and Replay from the start. Learner copy does not say harness, template, rubric, or “stage” plus a number. Do not add `class="eq"` or `data-term` to the hook or intuition panels. Do not put an `.eq` in the narration at all. Hook and intuition copy, and every stage 1–2 label, stay in everyday words. Put a one-line `[data-symbol-key]` in the instrument, directly under `[data-eq-slot]`, from the bridge onward. It is a sentence, not a disclosure, and it does not repeat the gloss chips as a list. On Bayes, define H and D and show `P(H|D)` beside `P(D)`.
- Put Check’s cue in the button row (`[data-action-cue]`). The prompt may not say “press Show me” while Check is the control. Do not repeat a control label in the prompt, the heading, or a second readout.
- Write the bridge and formal equations once, inside `[data-eq-slot]` on the instrument, after `.narrative`. Each term is a `button.term` with `data-term`, `data-gloss` in at most eight everyday words, a color class (`t-teal`, `t-blue`, `t-accent`, `t-gold`, `t-violet`, `t-green`), and an `aria-label` in words. A sum, a root, or a sine is one of those terms, not a bare operator. Mark them `data-eq="bridge"` and `data-eq="formal"`. Keep each core equation to the symbols the learner has manipulated. Put an optional extra formula in `details[data-deeper]` with the summary “Go deeper”.
- Write at least two predict forms inside `[data-predict-stepper]`. Only the first is visible. The rest start with `hidden`. `data-answer` equals one radio `value`. Fill `data-correct`, `data-incorrect`, and `[data-explain]`. The explanation is one sentence starting with “Because”. The reveal button says “Show me”. Question stems do not use a term the page has not already shown in plain words.
- Put `[data-plain]` directly under the canvas, with a `[data-success]` cue inside it. Put the primary control in `[data-primary]` immediately after that line, and put `.narrative` immediately after that control. The equation and later controls follow the stage, so a newly revealed slider cannot bury the takeaway or the question. Add a `[data-hint]` chip in the primary control, in normal flow. Gate later controls with `data-from-stage` or `data-stages`, and tuck rare sliders in `details[data-more]`. The lede above the picture is one sentence and does not give away the result.

In `main.js`:

- Keep state in one object.
- Draw from that state. Read `hotTerm()` inside the draw. Call `paintReveal(ctx, w, h)` at the end of every draw so a locked guess moves the picture.
- Open on a populated state. If the canvas is draggable, add `is-drag` on the frame and draw `grabHandle` on the grip.
- Call `onHotTerm` so a hover or a tap redraws.
- Use `stageReached` when the picture itself should change at a stage boundary, not only the controls.
- Update the canvas `aria-label` and the `[data-plain]` sentence when the meaningful state changes. Call `markSuccess` when the hook’s discovery goal is met.
- Register `onScenario(id, { setup, reveal })` for each `data-predict-id`. `setup` runs when the question becomes active and must show the picture the question is about. `reveal` runs when the guess locks and when Show me is pressed.

## 3. Register the page

- Add the concept to `assets/js/manifest.js` and to `harness/checklist.json` in that order. `next` and `related` must be real slugs.
- Add a card to `[data-concept-grid]` on `index.html`, in manifest order. The `href` is `concepts/<id>/`. Include a 16:9 inline SVG thumbnail and `data-concept-slug`. In source order the question is the `h2`, then `.card-name` (concept name plus a `.card-tag` for the everyday topic). `.card-domain` carries the number, the domain, and “Start here” on the first concept. `.card-meta` is `Domain · level · ~N min`. Leave “How a page thinks” in the footer, and put the harness links in `[data-for-authors]`: the guide, the specification, the rubric, and `PROCESS.md`.
- Add a link on `harness/guide.html`.

Paths stay relative. Do not start an asset URL with `/`.

## 4. Check the mathematics

If the page computes something a test can share, put the function in `assets/js/math.js` and add a case to `tools/math.test.mjs`. Test the numbers the learner is asked to trust: a known posterior, a known eigenvalue, an integral, a sampling moment.

The sentence under the figure uses the same rounding as the figure.

## 5. Verify

```bash
npm install
npm run verify
```

Then read the page in a browser with `npm run serve`. On the hook, ignore the later stages and try to say what the picture is doing. Tab to a symbol on the bridge and confirm the figure answers. Submit a wrong prediction. Turn on reduced motion and confirm nothing plays by itself.

## 6. Copy rules that are easy to miss

- The hook is visible in the HTML. Later stages carry the `hidden` attribute. Prediction forms after the first do too.
- Stage tabs use one visible role so six of them stay on one row. The topic stays in `.stage-topic` for the accessible name. There is no meter and no “So far” log.
- Every button has `type`.
- Every range sits inside a label or has an accessible name, and has an `output` whose `for` matches the input `id`.
- The live region exists even when it is empty: `<div class="sr-only" data-live aria-live="polite"></div>`.
- Canvas text uses the halo helper so labels survive the grid.
- Do not introduce a second visual theme.
- Do not load a remote script, font, or image.
- Write English only.

## Stage prompts

Keep a one-line prompt (`#prompt`) and update it from the `ninti:stage` event. The studio hides it from sight: the takeaway and the plain-language line already say what to notice. The prompt remains the next physical action for assistive tech: “Drag the arrow”, “Slide the window to the right”, “Draw one”. It is not a summary of the theory, and it must not repeat a control’s label.
