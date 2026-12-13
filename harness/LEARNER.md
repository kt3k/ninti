# Acquisition grader

A newcomer has acquired a concept, or they have not. A quiz score is not that test. The headline result is **acquired** or **did not understand**. If any one of the five dimensions below is missed, the verdict is did not understand, even when the other four are excellent. A per-dimension note is kept for diagnosis. It is not added up.

The learner starts knowing none of the five. They may use only the text they actually read, plus the work they did on an exercise the page asked for. The page tells them the concept's name and its statement. They do not invent that name from outside the page, and a name the page states is part of what they learned.

The medium is not a score. An essay, a story, a dialogue, a worksheet, a series, a printable sheet, and an interactive page are graded with this same file. `tools/budget.mjs` is the arithmetic, so a second run matches.

## The five gates

The Examiner writes `concepts/<slug>/exam/assessment.json` from the concept name alone, before any analysis or candidate exists. The Auditor freezes it. The Designer does not read that directory. The Grader is the role that opens it. A bar a newcomer could pass without the standard procedure is too lenient.

| Dimension | The newcomer can say, in their own words |
| --- | --- |
| `definition` | One standalone grammatical sentence, with a main verb: the concept's name, what it is, the key formula or operation, and, in plain words, what that result means or what the operation does. The reader must be able to say what the named thing is for from that sentence alone. "Which is that quotient", "this rule", or "that limit" fails when the sentence does not itself state the formula. "Returns F(omega)" or "turns evidence into the cause" fails when the sentence never says what that result is. A relative clause with no main clause fails, even if it contains the formula. A property has to follow from that sentence. Reciting consequences without the statement fails |
| `motivation` | Why anyone came up with the idea, and what puzzle or need existed before it |
| `use` | Which concrete problems it solves, or historically solved |
| `procedure` | A procedure they then carry out on the fresh example, with the work shown |
| `core` | The usual misconception the statement overturns |

`freshExample` is part of `procedure`. The example is not printed on the page. The learner shows the arithmetic or the mapping. A restatement of the rule with no work fails `procedure`.

## Skimmer and Reader

**Skimmer.** This result matters most. The low-attention newcomer meets the first screen of whatever medium the page is, and follows the budget below. A wall of text bounces them. They do not read hidden text. The Grader judges acquisition only on the blocks the trace marks `read` or `did`.

**Reader.** The diligent newcomer reads the whole page, including text that starts hidden, and does every exercise. The same five gates apply. There is no word budget. A Reader pass does not rescue a Skimmer failure when a winner is chosen. Record both.

## First screen and a wall

`tools/learner-capture.mjs` lists blocks in reading order: each `h1`, `h2`, `h3`, `p`, `li`, `button`, `label`, and `figcaption` that does not sit inside another of those, with its word count, `top`, `left`, whether the box meets the 1280×720 viewport, its `data-part`, and any `data-op` exercise.

Prose is `p`, `h1`, `h2`, `h3`, `li`, `figcaption`. The skip link and the words "All explainers" are chrome and are not read.

The page sets `data-medium` on `body`.

| Medium | First screen | A wall |
| --- | --- | --- |
| `interactive` | The 1280×720 viewport, picture and words together | Any in-view prose block over **40** words, or more than **80** words of in-view prose |
| `essay` | The same viewport. An essay set so the opening occupies the screen is still an essay | Same 40 and 80 on the words actually in view |
| `story` | The viewport: the panels and captions the eye meets first | Same 40 and 80 |
| `dialogue` | The viewport: the opening exchange | Same 40 and 80. One speech over 40 words in view is a wall |
| `problems` | The viewport: the instructions and the first problems in sight | Same 40 and 80 |
| `series` | Part 1, as far as the viewport shows. Later parts are later sessions | Part 1 uses the viewport rule. A later part is a wall when that part's own prose totals over 80 words or any block of it exceeds 40, and then the reader does not open it |
| `sheet` | The viewport, same as an essay. A sheet that is typeset as one crowded glance still shows that mass in view | Same 40 and 80 on the words actually in view. A sheet is not punished for words below the fold |

A wall is rejected on sight. The learner leaves. The trace has one row, `action: left`. Nothing is read. Every dimension fails.

Audio and video are not in this table. The capture reads text in the page. It cannot hear a recording or watch a silent clip. Those formats are not candidates. A transcript would be graded as the text it is, which is an essay or a dialogue, not as the recording.

## Budget

If the opening is not a wall, reading starts with **36** words.

For a series, only part 1 is in the first session. The reader opens the next part only when the budget after the previous part is still at least 36, which means the part paid for itself. A later part that is a wall ends the series.

For every medium except a series, the reader continues in order of `top`, then `left`, including blocks below the fold. Hidden blocks are excluded. A sheet is read the same way. The wall is the mass actually in the first viewport, not the length of the whole document.

For each block:

1. If its word count is greater than the budget, stop. That block is not read. The trace row says `stopped`.
2. Otherwise pay the word count.
3. Rate the block by meaning, as below.
4. If understood is 1 and interest is at least 1, add `12 × interest` words.
5. If understood is 0, subtract 8 words, and do not go below 0.
6. If understood is 1 and interest is 0, the budget stays at the value after the payment.

### Meaning, not spelling

`tools/budget.mjs` asks what the sentence is about. A plural, a possessive, or an ordinary verb ending is the same meaning as the root. "Bridges" is a bridge. "Cars" is a car. "Lenses" is a lens. "Doctors" is a doctor. "Factories" is a factory. The rater does not require the singular spelling, and it does not treat a longer lookalike as the root: "cartoon" is not a car.

- **Understood 0** when the block has more than 32 words, or it uses eigen, posterior, harmonic, theorem, or coefficient, including their ordinary inflections, without a gloss. A gloss is "means", "is a", "is an", "called", or "which is". The noun "mean" is not a gloss: "the mean of the sample" does not explain "theorem". Otherwise understood is 1.
- **Interest 2** when a short block's number is doing work: it also names a concrete thing or a procedure, or it contains a contrast (not, only, instead, still, wrong, zero, never), or it contains at least two numbers. A heading that only says "Session 1" is not interesting for having a numeral. Inflections count, as above.
- **Interest 1** when interest is not already 2 and the block is about a concrete job or object (doctor, disease, illness, spam, heat, sound, picture, image, music, map, bridge, speed, poll, census, factory, filter, lens, car, carriage, population, tone, signal, and the inflections of those), or it states a procedure (divide, add, count, average, multiply, subtract, minus, rise, factor, speed), or it is a button or label of at most 8 words, or it is an `h1` of at most 14 words.
- **Interest 0** otherwise.

A short control is cheap engagement on an interactive page: its label is a block, and a visible number next to it is its own block. The learner does not have to click for a result that is already on screen. `budget.mjs` does not press buttons. A page that hides a gate behind a click has not given it to this reader. A page with no controls is not punished for having none.

### Exercises

A worksheet marks a problem with `data-op` and `data-args` on the paragraph. The visible sentence does not contain the result. When the reader has budget to read the problem, they do it. The trace adds a row `action: did`, the words of the line "Worked: …", understood 1, interest 2.

| `data-op` | `data-args` | Work |
| --- | --- | --- |
| `share` | true count, false count | true of (true + false) |
| `subtract` | end, start | end minus start |
| `average` | the draws, comma-separated | their sum divided by how many |
| `factor` | new length, old length | new divided by old |
| `fourier` | a speed | 1 over that speed when it is odd, otherwise that speed stays off |

The fresh example in `exam/assessment.json` is still a different case, and only the Grader sees its prompt and its result. Doing a worksheet on the page is not a substitute for that fresh work. It is evidence the reader can carry a procedure out.

## Trace

Each row records the block text, the word count, understood, interest, the budget after the row, and `read`, `did`, `stopped`, or `left`. `DESIGN.md` for a live concept includes that trace for the Skimmer on the winner, and the Grader's verdicts for every candidate in the latest comparison.

## Depth

Passing a gate is not the same as saying it richly. After the verdict, note each dimension:

- **missed** — the gate failed.
- **thin** — one bare claim, with no who, no failed attempt, or no second case.
- **solid** — the claim plus one concrete detail.
- **rich** — motivation names the puzzle and what was tried before the idea; use names more than one job and how the idea is used there; procedure is a rule plus work the reader showed; core states the idea and why the misconception fails.

Depth is judged from the text that reader actually read, not from sentences they never reached.

## Verdict and rank

On the text actually read, and not on the rest of the page, judge each pass bar.

- `procedure` passes only if the fresh example is worked and the result matches `freshExample.accept`.
- Any failed dimension → **did not understand**.
- All five pass → **acquired**.

Rank candidates in this order:

1. Acquired by the Skimmer.
2. Among those, acquired by the Reader.
3. Among those, the deeper notes, counting rich above solid above thin, with motivation and use first.

A Reader who acquired the idea does not rescue a Skimmer who did not. A familiar medium does not win. If the rank is a tie, keep the candidate whose trace reached all five gates in fewer words, and say that the extra words did not buy depth.

## Prompts

The Grader, for the Skimmer, after `node tools/budget.mjs` has listed the read text:

```text
You know none of the motivation, the use, the procedure, or the core idea.
Do not use outside knowledge. Use only the text below, which is all you read.
Lines that start with "Worked:" are arithmetic you did from the page.

Text:
[the read field]

Pass bars and the fresh example are in concepts/<slug>/exam/assessment.json.
The Designer does not read that file. The Grader does.
For the procedure, do the fresh example and show the work.
Say, in your own words, what you can answer for each dimension.
For definition, use the definition sentence by itself. A naive reader has to be able to say what the named thing is for, from that sentence and its formula. A vague verb or a bare symbol is "not acquired".
If the text never gave it, say "not acquired" for that dimension.
Then mark each acquired dimension thin, solid, or rich, using harness/LEARNER.md.
```

The Grader, for the Reader: the same prompt, with the full page text plus every "Worked:" line, instead of the read field.

## Retired

The multiple-choice score and the transfer-item total are retired. They measured whether the page repeated a probe. They did not measure whether a newcomer acquired the idea. An interactive page is not the default medium.
