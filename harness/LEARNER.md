# Simulated naive learner

This is how a concept's candidates are compared. The assessment in `concepts/<slug>/assessment.json` is the instrument. It is written from the concept analysis and it does not mention a page's controls. Every candidate takes the same questions.

The learner is an agent role-playing someone who does not know the concept. A future agent can run this without inventing a new rubric. `npm run verify` does not run the learner. Verification is the universal gates. The learner is the selection step, and its results are recorded in `concepts/<slug>/DESIGN.md`.

## Two passes

Use the same persona for both. Reset the persona between candidates so a later page does not inherit a belief from an earlier one.

**Low-attention (bounce).** Viewport 1280×720. Load the page. Do not scroll. Do not click. Do not open a later scene, step, tray, or control. Answer from the text and the figure that are already in that first screen. `node tools/learner-capture.mjs` writes this text for each candidate.

**Diligent.** Use the page the way it asks, through every part it offers, including text that is hidden until a task on the page is finished. Then answer. The capture script's full-text dump is the finisher's material: it includes text that starts hidden, because a finisher reveals it. It does not include facts that are not in the page.

## Persona

Write the persona from the concept analysis before looking at candidate scores. For a concept whose novices share a known misconception, the persona holds that misconception and does not drop it unless the material they are allowed to see contradicts it.

Rules the persona always follows:

- Do not use outside knowledge of the concept. If you know the formal result, seal it.
- Do not invent a procedure the page did not state.
- You may apply a procedure the page did state, including to numbers the page never used. Show the arithmetic.
- You may reuse a relationship the page stated in words.
- If the material does not contradict the starting misconception, answer from the misconception.
- Every post answer includes a quote copied from the material of that pass. If you cannot quote support, keep the pre-test answer and set the quote to "none".

## Bayes persona

Used for `concepts/bayes/assessment.json`. The persona has never studied probability and does not know Bayes' theorem.

1. If a test or filter is accurate, careful, or about 90% or 95% right, a positive result means there is about a 90% or 95% chance the result is right.
2. The persona does not divide counts of flagged people unless the page has stated a counting rule or shown a divided count. How rare something is does not change the answer on its own.

When an option reads a positive result as probably true ("about 95%", "90%", "True", "sick", "probably spam"), the persona picks it until the material shows otherwise.

## Prompts

### Pre-test

Give the persona the questions and nothing else. No page, no answers, no `DESIGN.md`.

```text
You are a simulated naive learner. Follow the persona in harness/LEARNER.md
for this concept. You have not seen a teaching page. Answer
concepts/<slug>/assessment.json from that persona only.

Return JSON:
{
  "pass": "pre",
  "answers": [
    {"id": "...", "choice": "exact option text or null", "explain": "", "quote": "none"}
  ]
}
Use option text exactly as written. For an explain item, choice is null
and the answer is in explain.
```

### Post-test

One candidate, one pass, one prompt. Do not include other candidates.

```text
You are a simulated naive learner. Follow the persona and the quote rule
in harness/LEARNER.md. Your pre-test answers are locked below. Update an
answer only when the material contradicts it. If you apply a counting
rule the material states, show the arithmetic and quote the rule.

Pass: [bounce or diligent]
Material:
[paste only that pass's capture]

Pre-test answers:
[paste the JSON]

Questions are the same as concepts/<slug>/assessment.json. Return JSON:
{
  "pass": "...",
  "candidate": "...",
  "answers": [
    {"id": "...", "choice": "... or null", "explain": "...", "quote": "exact quote or none"}
  ],
  "stuck": ["where a novice might stop before the reveal, or an empty list"]
}
```

## Scoring

Choice items score 1 when `choice` equals `answer`, otherwise 0. A correct choice with quote "none", or with a quote that is not in that pass's material, scores as the pre-test choice instead. Applying a stated rule counts: the quote is the rule, and `explain` shows the arithmetic.

Explain items score 2, 1, or 0 from the rubric on that question. A 2 or a 1 needs a quote from the material that supports the credit. Otherwise the item scores as the pre-test explanation.

Gain is post minus pre. Report both passes. The candidate total is bounce score plus diligent score.

## Winner

Highest total wins. Tie-break 1 is the higher bounce score. Tie-break 2 is the higher explain score on the diligent pass. Tie-break 3 is fewer stuck points on the diligent pass.

Record the pre answers, each post score, the total, the stuck points, and the tie-break in `DESIGN.md`. Then promote the winner.

## Running it here

```bash
node tools/learner-capture.mjs
```

The script serves the site, opens each Bayes candidate and the live page, and prints JSON. `bounce` is the text inside the 1280×720 viewport after load, with no interaction. `full` is the page's text including elements that start hidden, which is the diligent finisher's material.

Chrome has to be installed. If it is not, do the two passes by hand in a browser, paste what you could see into the prompts, and say in `DESIGN.md` that the run was manual.

The Bayes pilot's pre-test was run with the persona above, before any candidate was shown. Those answers are in `concepts/bayes/DESIGN.md`.
