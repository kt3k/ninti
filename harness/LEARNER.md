# Acquisition grader

A newcomer has acquired a concept, or they have not. A quiz score is not that test. The headline result is **acquired** or **did not understand**. If any one of the four dimensions below is missed, the verdict is did not understand, even when the other three are excellent. A per-dimension note is kept for diagnosis. It is not added up.

The learner starts knowing none of the four. Outside knowledge is sealed, including the formal name of the result. They may use only the text they actually read.

## The four gates

Each concept's `assessment.json` states the pass bar in ordinary words, written from the concept analysis before the page is built.

| Dimension | The newcomer can say, in their own words |
| --- | --- |
| `motivation` | Why anyone came up with the idea, and what puzzle or need existed before it |
| `use` | Which concrete problems it solves, or historically solved |
| `procedure` | A procedure they then carry out on the fresh example, with the work shown |
| `core` | The idea itself, including the usual misconception it overturns |

`freshExample` is part of `procedure`. The example is not printed on the page. The learner shows the arithmetic or the mapping. A restatement of the rule with no work fails `procedure`.

## Two readers

**Low-attention.** This result matters most. They see the page at 1280×720 the way a viewer does, and they follow the budget below. They do not read hidden text. Acquisition is judged only on the blocks the trace marks `read`.

**Diligent.** They read the whole page, including text that starts hidden, because they finish. The same four gates apply. There is no word budget. A diligent pass does not rescue a low-attention failure when a winner is chosen. Record both.

## Wall of text

`tools/learner-capture.mjs` lists blocks in reading order: each `h1`, `h2`, `h3`, `p`, `li`, `button`, `label`, and `figcaption` that does not sit inside another of those, with its word count, `top`, `left`, and whether the box meets the 1280×720 viewport.

Prose is `p`, `h1`, `h2`, `h3`, `li`, `figcaption`. The skip link and the words "All explainers" are chrome and are not read.

The opening is a **wall** when either of these is true:

- Any prose block in the viewport has more than **40** words.
- The prose blocks in the viewport have more than **80** words together.

A wall is rejected on sight. The learner leaves. The trace has one row, `action: left`. Nothing is read. Every dimension fails.

## Budget

If the opening is not a wall, the learner reads every remaining block in order of `top`, then `left`, including blocks below the fold. Hidden blocks are excluded.

Start with **36** words.

For each block:

1. If its word count is greater than the budget, stop. That block is not read. The trace row says `stopped`.
2. Otherwise pay the word count.
3. Rate the block with the rules below.
4. If understood is 1 and interest is at least 1, add `12 × interest` words.
5. If understood is 0, subtract 8 words, and do not go below 0.
6. If understood is 1 and interest is 0, the budget stays at the value after the payment.

Ratings, applied by `tools/budget.mjs` so a second run matches:

- **Understood 0** when the block has more than 32 words, or it uses eigen, posterior, harmonic, theorem, or coefficient without "means", "is a", "called", or "which is". Otherwise understood is 1.
- **Interest 2** when the block is prose of at most 18 words and contains a digit, or it contains a digit and one of: not, only, instead, still, wrong, zero, never.
- **Interest 1** when interest is not already 2 and the block names a concrete use (doctor, disease, spam, heat, sound, image, picture, music, map, bridge, speed, poll, factory, filter, lens, car, population, tone, signal), or it names a procedure (divide, add, count, average, multiply, subtract, rise, factor, speed), or it is a button or label of at most 8 words, or it is an `h1` of at most 14 words.
- **Interest 0** otherwise.

A short control is cheap engagement: its label is a block, and a visible number next to it is its own block. The learner does not have to click for a result that is already on screen. They press at most one short button when its label was read and the trace still has budget, and only then are the newly shown blocks appended. `budget.mjs` does not press buttons. A page that hides a gate behind a click has not given it to this reader.

## Trace

Each row records the block text, the word count, understood, interest, the budget after the row, and `read`, `stopped`, or `left`. `DESIGN.md` for a live concept includes that trace for the low-attention reader.

## Verdict

On the text actually read, and not on the rest of the page, judge each pass bar.

- `procedure` passes only if the fresh example is worked and the result matches `freshExample.accept`.
- Any failed dimension → **did not understand**.
- All four pass → **acquired**.

The low-attention verdict picks the winner. A diligent acquired with a low-attention failure does not win. If both low-attention readers acquire, prefer the one whose trace read fewer words to reach all four bars. Do not prefer a familiar layout.

## Prompts

Low-attention, after `node tools/budget.mjs` has listed the read text:

```text
You know none of the motivation, the use, the procedure, or the core idea.
Do not use outside knowledge. Use only the text below, which is all you read.

Text:
[the read field]

Pass bars and the fresh example are in concepts/<slug>/assessment.json.
For the procedure, do the fresh example and show the work.
Say, in your own words, what you can answer for each dimension.
If the text never gave it, say "not acquired" for that dimension.
```

Diligent: the same prompt, with the full page text instead of the read field.

## Retired

The multiple-choice score and the transfer-item total are retired. They measured whether the page repeated a probe. They did not measure whether a newcomer acquired the idea.
