# Rubric

The automated bar is the universal gates in `SPEC.md`. This file is for a person, or a reviewing agent, looking at a page as a learner. The question is whether the design conveyed the concept to that kind of person. It is not a defect list against the retired v2 studio.

Score a judge 0, 1, or 2.

- 0 — you leave with the misconception you arrived with, or you cannot say what the page was about.
- 1 — you can repeat a phrase from the page, and you still miss a prediction a novice was supposed to gain.
- 2 — you can explain the idea and answer a case the page did not spell out.

A page is not rejected for a low judge score alone. The selection gate is acquisition in `LEARNER.md`: a low-attention newcomer either acquired the idea or did not. Use a low judge score to see who that gate might have skipped. Do not add a layout rule to raise a score.

The retired studio's rows — six stages, one equation slot, a 12-word takeaway, a sticky canvas, one column, gloss chips — are not criteria. Absence of that chrome is not a 0.

## Low-attention novice

You will look, and you may leave. You have no vocabulary for the field. You are at 1280×720 and, separately, at 390×844.

You have a small reading budget, and a wall of text makes you leave. `LEARNER.md` states what the first screen is for an essay, a story, a dialogue, a worksheet, a series, a sheet, and an interactive page, and it states the budget arithmetic. Judge only what that trace says you read, including the exercises you worked. If you cannot give the motivation, the use, the procedure on a fresh example, and the core idea, you did not understand.

Everyday words matter only because you do not have the formal ones yet. A formal word that arrives attached to an object you can already see is fine. A formal word used as a substitute for the idea is not.

## Visual and interaction

You notice where your eye goes and what your hand trusts. You are at 1280×720 and at 1024×600.

If the page has a picture or a gesture, do the picture, the sentence, and the gesture agree, or do they compete? If the page is prose, a story, or a sheet, there is no gesture to grade. Do not invent one. Can you tell a distinction from something other than color? Is anything on screen that does not help this idea? Craft is in service of the concept. A page that is plain and clear outscores a page that is polished and confusing. There is no house style to match, and interactive is not that style.

## Information architecture

You are trying not to get lost, and you are trying not to mistake an author's note for the lesson. You are at 1280×720.

Do you know what this page is about, and can you get back to the list of explainers? If the page has several parts, do you know which part you are in and what it is for? The landing page should match the manifest, including the legacy mark on pages that have not been redesigned. Author vocabulary (harness, template, rubric, stage numbers) can live in the author footer. It should not be required to use the page.

A required header, a required step count, and a required ending card are retired. Judge the path this page actually has.

## Mobile

You are on a phone at 390×844, with a thumb. The low-attention judge already asked whether the opening teaches. You ask whether you can finish the gesture the page actually uses.

If the page has controls, are they large enough and far enough from the edges? Does the page scroll sideways? If it has a drag, does the drag steal the scroll, or the scroll steal the drag? A page with no drag owes no answer to that. Type that you must read is large enough to read. A phone layout may be a different arrangement from the desk. It does not have to be a stacked copy of a desktop column that no longer exists.

## Structural lock-in prevention

The four judges improve a page. They can also freeze a library if every new concept is quietly built like the last winner. Lock-in is that habit.

Before a new live page is accepted, compare its medium to the live pages already in the library and to the retired studio. Ask one question: did this concept's divergence step generate different media, including one with no interaction, and did learner results pick the winner?

Fail the check when any of these is true:

- The new page repeats a previous page's format, and `DESIGN.md` does not show other approaches that were built and measured.
- Every candidate is interactive, so a non-interactive rival was never in the comparison.
- The new page repeats the retired studio (`data-stage-nav`, `data-eq-slot`, `data-predict-stepper`, a six-step rail) and `DESIGN.md` does not show that the studio won on the learner scores rather than by default.

`tools/check.mjs` enforces the second bullet on non-legacy pages: studio markers without a written divergence record fail the check. The first bullet is a judgment. `PLAYBOOK.md` is not evidence that the divergence step happened. A sentence of the form "we used the Bayes layout because it is in the playbook" fails this section.

A candidate may look like an older page. That is allowed inside `candidates/`. It becomes the live page only when the results say so, and `DESIGN.md` has to say so in the open.

## How a review writes

Write what you understood, what you still had wrong, and which judge you were. If the finding is a universal gate (contrast, overflow, a dead control, a console error), fix it in that page or in the checker. If the finding only makes sense for one layout, leave it in `DESIGN.md` as a note about that concept. Do not promote it into `SPEC.md`.
