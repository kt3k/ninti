# Ninti rubric

Score each row 0, 1, or 2. A concept page is ready when every row that the checker can see is a 2, no row is a 0, and the total is at least 64 of 70. The home page is scored on rows 14, 15, 17, 18, 31, 33, and 34.

The automated check covers the rows marked “check”. The others are a human or reviewing-agent judgment. A passing checker does not excuse a 0 on a judgment row.

| # | Criterion | 0 | 1 | 2 | Check |
| --- | --- | --- | --- | --- | --- |
| 1 | Hook before symbols | The first screen leads with notation | Notation is nearby but the picture is present | Hook and intuition contain no equation and no `data-term` | check |
| 2 | Single instrument | The page swaps representations each stage | The instrument persists but the learner must relearn it | One object carries hook through transfer | judgment |
| 3 | Segmenting | All controls and all stages are visible at once | Stages exist but every control is present on arrival | Later controls use `data-reveal` | check |
| 4 | Direct manipulation | State changes only by typing numbers | Sliders exist, the picture lags or jumps | Drag or slider updates the figure on the next frame, and the action is reversible | judgment |
| 5 | Accessible twin | The important state is mouse-only | A control exists but is unlabeled | Every continuous state has a labeled slider or button, with an output | check |
| 6 | Linked representations | Symbols and figure are unrelated | Color matches, but hover does nothing | `data-term` on the equation and `onHotTerm` in the picture | check |
| 7 | Not color alone | Meaning is color only | A legend exists, the figure still depends on hue | Shape, position, or text carries the distinction as well | judgment |
| 8 | Prediction | No guess, or the answer is visible first | One guess, or the reason is missing | At least two committed guesses, each with feedback, a reason, and a way to show the case | check |
| 9 | Formal honesty | The slogan is the theorem | The statement is right and missing a hypothesis | The statement matches a careful text, hypotheses included | judgment |
| 10 | Transfer | The page ends on the definition | A new story is described and not interactive | The same instrument answers a new question | judgment |
| 11 | Number agreement | The sentence and the figure use different values | They agree after a generous reading | The sentence uses the figure’s rounded values | judgment |
| 12 | Extraneous load | The page explains the interface at length, or decorates for its own sake | A few redundant captions | Copy points at the next thing to notice and then stops | judgment |
| 13 | Motion | Autoplay cannot be stopped, or reduced-motion is ignored | Playback exists with a stop control | Nothing plays until asked, and reduced motion refuses autoplay | judgment |
| 14 | Accessibility floor | Missing labels, contrast failures, or keyboard traps | Minor gaps | Skip link, one h1, `lang`, viewport, button types, canvas name, live region, visible focus | check |
| 15 | Static delivery | Requires a bundler or a server API | Mostly static with a remote asset | Relative local assets, ES modules, works on a static host | check |
| 16 | Mathematical tests | The formula lives only in the page and is untested | A comment claims a check | Shared pure functions have tests for the cases the page teaches | check |
| 17 | English | Another language appears in copy or comments | Mixed asides | English throughout, symbols used as mathematics | check |
| 18 | Interactive-first home | The landing page is an essay and the explainers are below it | Cards exist but sit under a long philosophy section | Thumbnail cards precede “How a page thinks” and sit above the fold | check |
| 19 | Above-the-fold instrument | The canvas or its main control starts below the first screen | Both exist, but the control is detached from the canvas | Canvas and `[data-primary]` fit together in the first viewport, including 1024×600 | check |
| 20 | No nested scroll | The widget scrolls inside the page | The picture fits on the hook and a later control is clipped | The instrument has no internal scrollbar and the equation is not clipped. The page itself may scroll | check |
| 21 | Stage rail | A step wraps onto a second line | Six steps exist but the current one is easy to miss | Six single-word steps share one row, and the selected step shows the place | check |
| 22 | Concise stages | A stage is a long essay | One stage runs past two sentences | Every stage is at most two short sentences | check |
| 23 | One prediction | All questions stack into a quiz wall | A stepper exists but several questions stay visible, or the question is below the fold | One question is on screen with the picture, then the next | check |
| 24 | One equation | The formula is repeated in the text and under the picture | One formula is easy to miss or clipped | A single slot under the control shows the current equation, unclipped, with one definition line under it | check |
| 25 | Live opening and affordances | The widget opens empty or blank | Something is drawn, but nothing invites a gesture | The opening state is populated, with an in-flow hint chip, grab handles on drags, and tappable terms | check |
| 26 | Everyday words first | Stage 1 shows Greek letters or formal names | Most labels are plain, but a tab or readout is not | Stage 1–2 tabs, readouts, and primary labels use everyday words | check |
| 27 | Stage-gated controls | The full cockpit is visible on arrival | Some extras are hidden, but stage 1 still shows several sliders or readouts | Stage 1 has one primary control and at most two readouts; the rest appear with `data-from-stage` or `data-stages` | check |
| 28 | Visible gloss | Equation terms are only explained on hover | A gloss exists but sits away from its symbol, or a sum, root, or sine has none | Every visible symbol carries its plain-word gloss, and tap or hover lights the picture | check |
| 29 | One-line takeaway | A stage is a paragraph with no headline | A takeaway exists but runs long | Every stage opens with a bold takeaway of at most 12 words, then at most two sentences | check |
| 30 | Prediction matches the picture | The question asks about a picture the canvas is not showing | The canvas updates only after the guess | The active question sets the canvas first, then Show me reveals it, with a one-line Because | check |
| 31 | Novice landing card | The card leads with a field label or a math name | The question is present but easy to miss | The question leads, the concept name follows, with a domain, a level, and that concept’s own minute cue | check |
| 32 | Stage stays with the picture | Changing stage hides the idea or the question under new controls | The idea is reachable only after scrolling past the cockpit | The takeaway, and on Predict the question and Check, sit under the sticky picture. Later controls follow them | check |
| 33 | Visual craft | Rust labels the page, type drops under 13px, or the sticky picture slices the text | The scale exists, but the action and the labels share one color | One rust action, a 13px floor, a paper fade under the sticky picture, a 40rem measure, and 16:9 landing thumbs | check |
| 34 | Honest wayfinding | Progress, the title, or the ending sends the learner somewhere the label did not name, or a learner sees author words | The path is mostly clear, but a resume link, a tab title, or the last step disagrees | The title matches the question. Resume opens that step by its role name. The ending says you finished, and a loop back is not labeled Next. Author words stay in the author row | check |
| 35 | Phone touch fit | The picture clips a caption, Check is cut off, or a slider steals the scroll | The page fits, but a closure link, the home mark, or the fade is tight | At 390×844 labels stay inside the picture, closure links and choices are 44px, the fade does not cover the sentence, and a vertical swipe on a slider can scroll | check |

## How to score a judgment row

Read the page in order, using only the controls the current stage has revealed. On the hook, say out loud what the picture is doing before you open the bridge. If you cannot, row 1 is not a 2 even when the checker is green.

On predict, commit the wrong answer on purpose. The reason should make the right picture inevitable. If it only says the guess was wrong, row 8 is a 1.

On transfer, change the nouns or the preset and answer the new question with the instrument. If you need a different diagram, row 10 is not a 2.

## Pass line

- No zeros.
- Every “check” row is a 2. `npm run verify` is the evidence for those rows.
- Total at least 64.

A page at 28 with a 1 on formal honesty is not ready to teach. Raise that row before adding decoration.
