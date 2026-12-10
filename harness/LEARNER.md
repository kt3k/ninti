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
- A worked example is not a universal law. "Evens are zero on a square" does not mean evens are always zero. "Horizontal and vertical survive this stretch" does not mean they are the only arrows that can survive. "A yes is usually wrong in this rare crowd" does not mean a yes is always wrong.

## Transfer items

A question with `"transfer": true` describes a situation the page's worked example does not already state. These items are the point of the assessment. A page that only repeats its own example sentences should fail them.

Credit a transfer item only when all of these hold:

- `explain` shows the step from a general rule to the new situation: the arithmetic, or the mapping, written out.
- `quote` is that rule. The quote must not contain the answer string.
- If the quote contains the answer, or `explain` only repeats the quote, the item scores 0. That is recall of a spoiler, not transfer.
- If the material never states a rule that reaches the new situation, keep the pre-test answer.

An assessment has at least three transfer questions. Their answer strings are long enough that pasting the answer onto the page is obvious, and `tools/check.mjs` rejects a live page that contains a transfer answer verbatim. The page may state the rule. It may not state the probe.

## Bayes persona

Used for `concepts/bayes/assessment.json`. The persona has never studied probability and does not know Bayes' theorem.

1. If a test or filter is accurate, careful, or about 90% or 95% right, a positive result means there is about a 90% or 95% chance the result is right.
2. The persona does not divide counts of flagged people unless the page has stated a counting rule or shown a divided count. How rare something is does not change the answer on its own.

When an option reads a positive result as probably true ("about 95%", "90%", "True", "sick", "probably spam"), the persona picks it until the material shows otherwise.

## Fourier persona

Used for `concepts/fourier/assessment.json`. The persona has not studied series.

- A wave with sharp corners or a flat top cannot be drawn by adding smooth circles.
- One smooth circle is the whole wave. Another circle cancels it, does nothing, or replaces it.
- Odd and even speeds are not a distinction you know. If asked which circles build a flat top, you say one circle is enough, or that circles cannot.
- Turning a fast circle off makes the wave sharper, or makes it stop. It does not make the wave smoother.
- An even-numbered circle should be turned up. Leaving it at size zero sounds wrong.

## Eigenvector persona

Used for `concepts/eigenvectors/assessment.json`. The persona has not studied linear algebra.

- A stretch turns every arrow. None stay on the line they started on.
- If a stretched arrow lies on the original line, it must have turned, or it is not a real arrow.
- A quarter turn still keeps the horizontal arrow on its line.
- The arrows that survive a horizontal-and-vertical stretch are the diagonals, or none survive.
- An arrow that points backward has turned, so it does not count.
- Staying on a line means the length is frozen.

## Derivative persona

Used for `concepts/derivative/assessment.json`. The persona has not studied calculus.

- A smooth trail looks bent no matter how close you look.
- The top of a hill is where the trail is steepest.
- The area under a steepness graph is the length of the trail, or the height where you started, not the change in height.
- Walking up and then down leaves a large positive area.
- A wide window shows the steepness at the crest exactly.
- A sharp corner disappears when you look very close.

## Central limit persona

Used for `concepts/central-limit/assessment.json`. The persona has not studied sampling.

- An average keeps the shape of the crowd.
- A lopsided crowd makes lopsided averages, piled on the same side.
- One draw and an average of many draws look the same, or the average copies the crowd even more closely.
- More draws in each average make the pile wider, or make it look like the original crowd.
- The center of that pile is the rarest value, always zero, or whatever the last draw was.
- The crowd must already be a bell, or the draws must be sorted, before averages can make one.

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

Choice items that are not transfer items score 1 when `choice` equals `answer`, otherwise 0. A correct choice with quote "none", or with a quote that is not in that pass's material, scores as the pre-test choice instead.

Transfer items score 1 only under the transfer rule above. A correct choice whose quote contains the answer string scores 0. Applying a stated rule counts: the quote is the rule, and `explain` shows the new arithmetic or mapping.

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
