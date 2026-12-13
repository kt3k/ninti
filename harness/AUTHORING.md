# Authoring a concept

`PROCESS.md` is the order of work. This file is the list of artifacts that order produces. Do not copy `concepts/` from a neighbor, and do not look for `templates/concept/`. That folder was removed on purpose.

## Files

```text
concepts/<slug>/DESIGN.md
concepts/<slug>/exam/assessment.json   not for the Designer
concepts/<slug>/candidates/<name>/index.html
concepts/<slug>/index.html
```

`<slug>` is lowercase and matches the folder, the manifest entry, and the card on `index.html`.

`DESIGN.md` has these sections: Analysis, Candidates, Results, Winner, What lost, Medium, Audit. The Designer writes the analysis and the candidates. The Examiner and the Auditor own the Audit section: rejected bars, reasons, and the approval. Results are the Grader's verdicts for the Skimmer and the Reader. Winner says why that rank won. Medium names the format of the live page.

The Examiner writes `exam/assessment.json` from the concept name alone: `passBars` for definition, motivation, use, procedure, and core, and `freshExample` with `prompt` and `accept`. The five bars are a gate, not a sum. Definition is the statement of the named concept, including what the result means in plain words. The Designer does not open `exam/`. The prompt and the accept string must not appear on a page or in `DESIGN.md`. `DESIGN.md` records the audit without copying the sealed example.

A candidate is a complete page. Relative asset URLs only. A link that reads "All explainers" points at the landing page. The optional kit is `assets/js/kit.js`. Using it is allowed. Importing another concept's script is not.

The live `index.html` is the winning candidate, with paths adjusted. The candidate folder stays.

## Register

Add the concept to `assets/js/manifest.js` with `legacy: false`. Add a card to `index.html` in that order. The card's question and name match the manifest. Do not mark it "Legacy (pre-zero-base)". That phrase is only for pages that have not been through this process.

If a formula should be shared with a test, put it in `assets/js/math.js` and add a case to `tools/math.test.mjs`. A formula that lives only in the page does not need a shared function. The sentence and the figure still use the same rounding.

## Verify

```bash
npm install
npm run verify
```

Then read the live page at 1280×720, 1024×600, and 390×844. The gates do not know whether the design taught anything. `DESIGN.md` is where that evidence lives.

## Easy to miss

- English only.
- One `h1`, a skip link, `lang="en"`, a viewport, button types, and an `alt` on any image.
- No remote script, font, or image.
- Phone controls that are not inline text are at least 44px.
- Text at least 13px, and contrast at the WCAG AA floor.
- The retired studio is not a starting point. If you build one anyway, it is a candidate, and it becomes the live page only if the learner results say so.
