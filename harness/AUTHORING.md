# Authoring a Ninti page

Use this when you are adding a concept, whether you are a person or an agent. The specification in `SPEC.md` is the contract. This file is the order of work.

## 1. Pick one idea

One sentence, with its hypotheses. If the sentence needs two pictures that do not share a state, it is two pages.

Write the sentence in ordinary English first. Then write the symbolic line you will be allowed to show at the bridge. If you cannot point at each symbol in the future picture, the symbol does not belong on the page.

## 2. Copy the template

```bash
cp -R templates/concept concepts/<id>
```

`<id>` is lowercase and matches the folder name, `data-concept`, and an entry in `harness/checklist.json`.

In `concepts/<id>/index.html`:

- Set `data-concept`, the title, the kicker, the `h1`, and the lede.
- Rename the six stage buttons so the labels are the learner’s verbs, not the internal ids. Keep the `data-stage-tab` values.
- Replace the hook and intuition copy. Do not add `class="eq"` or `data-term` to those two panels. Every stage, including bridge and formal, is at most two short sentences. Do not put an `.eq` in the narration at all.
- Write the bridge and formal equations once, inside `[data-eq-slot]` on the instrument. Each term is a `button.term` with `data-term`, a color class (`t-teal`, `t-blue`, `t-accent`, `t-gold`, `t-violet`, `t-green`), and an `aria-label` in words. Mark them `data-eq="bridge"` and `data-eq="formal"`.
- Write at least two predict forms inside `[data-predict-stepper]`. Only the first is visible. The rest start with `hidden`. `data-answer` equals one radio `value`. Fill `data-correct`, `data-incorrect`, and `[data-explain]`.
- Put the primary control in `[data-primary]`, immediately after the canvas. Add a `[data-hint]` chip there. Put spoilers (later sliders) on the instrument with `data-reveal`.

In `main.js`:

- Keep state in one object.
- Draw from that state. Read `hotTerm()` inside the draw. Call `paintReveal(ctx, w, h)` at the end of every draw so a locked guess moves the picture.
- Open on a populated state. If the canvas is draggable, add `is-drag` on the frame and draw `grabHandle` on the grip.
- Call `onHotTerm` so a hover redraws.
- Use `stageReached` when the picture itself should change at a stage boundary, not only the controls.
- Update the canvas `aria-label` when the meaningful state changes.
- Handle `ninti:apply` for each `data-predict-id` by setting the instrument to the revealing case.

## 3. Register the page

- Add the concept to `harness/checklist.json`.
- Add a card to `[data-concept-grid]` on `index.html`, above `[data-philosophy]`. The `href` is `concepts/<id>/`. Include an inline SVG thumbnail.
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
- Stage tabs use short labels so six of them stay on one row. The meter element `[data-stage-meter]` stays in the nav.
- Every button has `type`.
- Every range sits inside a label or has an accessible name, and has an `output` whose `for` matches the input `id`.
- The live region exists even when it is empty: `<div class="sr-only" data-live aria-live="polite"></div>`.
- Canvas text uses the halo helper so labels survive the grid.
- Do not introduce a second visual theme.
- Do not load a remote script, font, or image.
- Write English only.

## Stage prompts

Keep a one-line prompt on the instrument (`#prompt`) and update it from the `ninti:stage` event. The prompt is the next physical action: “Drag the arrow”, “Slide the window to the right”, “Draw one”. It is not a summary of the theory.
