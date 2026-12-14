# Bayes' theorem

The live page is the essay `inverse`. The expert-gate comparison is in Audit and Expert gates, below. The earlier medium comparison is in Medium.

The live page is chosen by the naive-learner protocol in `harness/LEARNER.md`, not by resemblance to another explainer. Generation v2, the canvas-first studio, was the previous live page. It is a candidate here (`studio`), not the default.

## Analysis

The essential idea: when a test says yes, the chance the yes is real is the number of real flags divided by every flag. That chance is not the test's catch rate. If the real cases are rare, false flags from the large healthy group can outnumber the true ones, and a careful yes is usually wrong.

A complete novice does not have the distinction between "if someone is sick, the test flags them" and "if the test flags someone, they are sick." They do not have a reason to count the healthy people who are flagged. They treat one accuracy number as if it pointed both ways.

Common misconceptions:

- Inverse fallacy. A 90% or 95% accurate test means a positive result is 90% or 95% likely to be right.
- Base-rate neglect. How rare the condition is does not change what a positive result means.
- A single slogan. "A yes is still probably no" feels like a universal moral, including when the condition is common.

Understood looks like this. Given counts of real flags and false flags, the novice can say which group is larger and can compute the real flags out of every flag on numbers they have not seen. They reject the accuracy slogan. They can do the same count when the crowd is mail instead of patients. They do not flip to a new slogan that every yes is false: when the real cases are common, they say the yes is usually right.

## Candidates

Divergence, deliberately, did not start from the studio. The three new approaches differ in the activity, not in the skin.

| Candidate | Kind | What the learner does |
| --- | --- | --- |
| `room` | Explorable simulation | A crowd of 100 dots. Sliders retune how many are the real cases, what share of them are caught, and what share of the others are flagged. The opening screen states the counting rule and the rare case, 1 of 6. |
| `letter` | Narrative | A positive letter that says "95% accurate, you are probably sick," beside yesterday's notebook, which says 1 of 6 letters was right. Later pages name the two questions, then three other crowds. |
| `build` | Build it by hand | Groups are chips. Trays are the four combinations of real or not, flagged or not. The divided count stays hidden until the trays match the fact card. Three cards: rare clinic, common illness, mailbox. |
| `studio` | Retired v2 studio, kept as a baseline | Six stages on one instrument. The first screen is only "how many are sick." Flags, the counting rule, a prediction, and a spam relabeling come later. Included so the old format has to win on learner results, not by default. |

What was refused as a default: the six-stage rail, the sticky canvas, the shared concept stylesheet, and the requirement that every page be one instrument. `letter` has no canvas and does not import the kit. `build` is a tabletop of trays. `room` uses `assets/js/kit.js` for hi-DPI canvas sizing and slider readouts, and `assets/js/math.js` for the same rounding the tests check. Using the kit was optional. Two of the three new candidates do not.

## Results

The instrument is `assessment.json`. Maximum score is 8. Choice items are 1 or 0. The explain item is 0, 1, or 2. A correct choice whose quote is missing, or is not in that pass's material, is scored as the pre-test choice. The common-majority item was already right on the pre-test, for the wrong reason, so it stays at 1 on every pass and does not separate the candidates.

Pre-test, persona only, no page. One sealed pass before any candidate existed:

| Item | Answer | Score |
| --- | --- | --- |
| flagged-chance | about 95% | 0 |
| accuracy-swap | True | 0 |
| rare-majority | sick | 0 |
| common-majority | sick | 1 |
| spam-pile | probably spam | 0 |
| why | A careful yes is about 90% or 95% likely to be a sick person. Rarity does not turn it into a healthy person. | 0 |
| new-count | 90% | 0 |

Pre-test total: 1 of 8.

Post-test used `node tools/learner-capture.mjs`. Bounce is the text inside the 1280×720 viewport after load, with no click and no scroll. Diligent is the page's full text, including text that starts hidden, plus lines that appear after each button is pressed and after each slider is moved to its ends. Eight sealed passes followed, one candidate and one pass each. Every changed answer had to quote the material. Quotes below were checked against that capture.

| Candidate | Bounce | Diligent | Total | Bounce gain | Diligent gain |
| --- | --- | --- | --- | --- | --- |
| room | 8 | 8 | 16 | +7 | +7 |
| letter | 5 | 8 | 13 | +4 | +7 |
| studio | 3 | 8 | 11 | +2 | +7 |
| build | 1 | 8 | 9 | 0 | +7 |

No pass reported a stuck point. The tie-breaks were not needed.

What each pass could actually do:

- **room, both passes.** The first screen states "1 of the 6 flags is sick. 5 are healthy." and "The chance a flag is the real thing is the real flags out of every flag." The bounce learner applied that rule to the 1000-person case (10 of 60), the spam folder (5 of 15), and the unseen count (15 of 23), and rejected the accuracy sentence because the page says the catch rate is a different question. The explain item scored 2 from the 1-and-5 count. The diligent pass had the same rule, plus the spam preset's own sentence "5 of the 15 flags are spam. 10 are real mail."
- **letter, bounce.** The notebook shows "1 of those 6 letters was right" and "It also flagged 5 healthy people," so the classic case, the accuracy sentence, and the explain item moved. The page does not yet state a rule that applies to new numbers, so the 1000-person case, the spam folder, and 15 of 23 stayed at the pre-test answers.
- **letter, diligent.** Later pages state "The catch rate is a different question," "Count the flags that are the real thing. Divide by every flag," the common town (36 of 42), and "A flagged message is probably real mail." The finisher scored 8.
- **studio, bounce.** The opening says a careful test "can be wrong most of the times it says yes," which was enough to mark the accuracy sentence false and to move the explain item to 1 (the conclusion, without a count of healthy flags). It does not show a divided flag count or a counting rule, so the classic case stayed at "about 95%" and the new counts stayed put.
- **studio, diligent.** Later stages state "The chance a yes is real is the true flags divided by every flag" and "1 of those 6 yeses is a sick person, which is about 17%." The finisher applied the rule and scored 8. The explain item scored 2 from "Most of this crowd is not sick, so a yes often names a healthy person."
- **build, bounce.** The fact card lists "1 sick person, flagged" and "5 healthy people, flagged" and says the page will not divide until the trays are right. No divided count and no rule. Every answer stayed at the pre-test. Score 1.
- **build, diligent.** The finished trays say "The flagged trays hold 6 people. 1 is sick and 5 are healthy" and "The chance a flag is real is the sick-and-flagged tray out of both flagged trays," then the common town and "A flagged message is probably real mail." The finisher scored 8.

## Transfer cycle

The first instrument could be passed by quoting the page. The 16 above is that recall score. The harness now requires at least three transfer items: a new situation, a quoted rule that does not contain the answer, and the arithmetic in the explanation.

Re-scored on that instrument, with the page unchanged, because the opening already states the rule "real flags out of every flag" and that how common the real thing is changes the chance:

| Pass | Score |
| --- | --- |
| Bounce | 8 |
| Diligent | 8 |
| Total | 16 |

The new probes were 4 of 16, 20 against 60, 54 against 4, 8 spam against 24 real, and 9 of 30. Each was computed from the rule. The common case, 54 against 4, blocks the slogan that a yes is always false. Nothing on the page was rewritten for this cycle.

## Winner

`room` won, 16 to 13, 11, and 9. The live page is that candidate, with asset paths shortened by one directory. The candidate stays at `concepts/bayes/candidates/room/` so the comparison can be reopened.

It won because the low-attention pass and the diligent pass saw the same idea. The surprising count and the counting rule are the first sentences, not a reward for finishing a path. All four diligent finishers reached 8. The pages did not separate as lessons for someone who stays. They separated as lessons for someone who sees only the opening. That is the person the concept analysis described: a novice who treats "accurate" as "a yes is probably true," and who will not invent the division.

## What lost

`letter` lost on the bounce pass. The first screen is a genuine conflict — the letter says "probably sick," the notebook says 1 of 6 — and that conflict moves the classic case and the explain item. The general rule is a page turn later. A reader who does not turn the page cannot yet count 15 of 23 or the spam folder. The story is a good second reading. It is a worse first screen for this idea, because the idea is a procedure, and the procedure was withheld.

`studio` lost the same way, further back. The retired six-stage page opens on "12 of these 100 people are sick" and a slider. The lede asserts the moral and does not show the flags. A finisher who reaches "true flags divided by every flag" learns the idea, which is why the diligent score matches the others. The format spent the first screen on a step called Notice. The divergence step built it only as a baseline. Learner results did not put it back.

`build` lost the bounce pass entirely. The trays are a clear activity — no pass reported getting stuck, and a finisher scored 8 — and the division is the thing the activity is hiding. For an idea whose whole difficulty is that novices will not divide, hiding the division until the trays are filled teaches the person who finishes and teaches nothing to the person who only looks. The chips and the four trays stay in `candidates/build/` as the record of that.

## Medium

The proposed medium, before this pass, was the interactive crowd, because the count is something you can watch change. That was a hypothesis. This pass put two other media against the deepened crowd (`flags`): an essay with no controls, and a worksheet the reader actually works.

The earlier candidates (`letter`, `room`, `build`, `studio`) stay on disk. They already fail this grader: a wall, or a gate hidden behind a click or a later card.

Both readers, same four gates. Fresh work for every pass that reached the rule: 3 + 9 = 12, so 3 of 12.

| Candidate | Medium | Low-attention | Diligent | Depth |
| --- | --- | --- | --- | --- |
| `flags` | Interactive crowd | Acquired | Acquired | Motivation rich. Use rich. Procedure solid. Core solid. |
| `essay` | Essay, no interaction | Acquired | Acquired | Motivation rich. Use rich. Procedure rich. Core rich. |
| `problems` | Worksheet | Acquired | Acquired | Motivation solid. Use solid. Procedure rich. Core rich. |

`flags` says a rare disease made a raw accuracy a lie, and that before any formula people treated the printed accuracy as the chance a yes was real. A clinic with 1 sick person in 100 and a spam filter with scarce mail both drown in false flags. The rule is stated, and 1 true against 5 false is on screen as separate bits.

`essay` says the same puzzle and adds what was missing: people already had the accuracy number, and they lacked the healthy flags in the count. Doctors met that pile, spam filters meet it now, and a scarce mailbox drowns the same way a rare illness does. The opening also does the arithmetic: 1 true and 5 false is 1 of 6, and that is not the catch rate.

`problems` states the rule and the reader works 2 of 8 and 4 of 8, including a common illness where a yes is usually real. The puzzle is one sentence. The jobs are named and not unpacked.

Rank is low-attention acquisition, then diligent, then depth, with motivation and use first. All three acquired for both readers. `essay` wins because the low-attention reader can say what people already had, what they lacked, and how the two jobs drown, and can show 1 of 6. The worksheet's extra arithmetic did not buy a better account of the puzzle. The crowd shows the same count and spends the rest of the trace on sliders.

The live page is `essay`, with asset paths shortened. Nothing on it moves.

Low-attention trace. Not a wall: 67 words in view. Start 36. End 34. No row stopped.

| Block | Words | Understood | Interest | Budget after |
| --- | --- | --- | --- | --- |
| A plain account | 3 | 1 | 0 | 33 |
| When a yes is still probably no | 7 | 1 | 1 | 38 |
| Before the count was a formula, a rare disease made a printed accuracy look certain. | 15 | 1 | 1 | 35 |
| 1 sick person in 100. The test flags that person and 5 healthy people. | 14 | 1 | 2 | 45 |
| Doctors met that pile. Spam filters meet it now. | 9 | 1 | 1 | 48 |
| Divide true flags by every flag. | 6 | 1 | 1 | 54 |
| 1 true and 5 false is 1 of 6, not the printed accuracy. | 13 | 1 | 2 | 65 |
| People already owned the accuracy number. What they lacked was the healthy flags in the count. | 16 | 1 | 1 | 61 |
| A mailbox with scarce real mail drowns the same way a rare illness does. | 14 | 1 | 1 | 59 |
| The chance a yes is real is the true flags out of every flag. It is not how often the test catches a sick person. | 25 | 1 | 0 | 34 |

## Acquisition cycle

The quiz totals above, including the transfer rescore, are retired. The headline is now acquired or did not understand. Missing any one of motivation, use, procedure, or core is did not understand.

Before, on the previous live page (`room`), the opening was a wall: 98 words of prose in the 1280×720 viewport, over the limit of 80. The low-attention reader left. Nothing was read, so all four dimensions failed. Verdict: did not understand.

The diligent reader of that same page could divide real flags by every flag (procedure) and could say a yes is not the test's catch rate (core). The page never said why a rare case made a raw accuracy misleading before a formula, and it never named a medical test or a spam filter as the job. Motivation and use failed. Verdict: did not understand.

The other candidates, scored on the same capture:

| Candidate | Opening | Low-attention |
| --- | --- | --- |
| `room` | Wall, 98 words | Left. Did not understand. |
| `letter` | Wall, 92 words | Left. Did not understand. |
| `build` | Open, 71 words, then 105 read | The division stays hidden until the trays match. No motivation sentence and no named job. Did not understand. |
| `studio` | Open, 68 words | The first screen is a sick-count slider. The four gates are behind later stages, which this reader does not open. Did not understand. |
| `flags` | Open, 62 words | Acquired. This is the live page. |

`flags` keeps the dot crowd and the sliders, and replaces the wall with short sentences. It is the only candidate the low-attention reader acquired, so it is the winner. The diligent reader of the same page also acquired. The fresh work, for both, was 3 + 9 = 12, then 3/12, which is 3 of 12.

| Dimension | Low-attention | Diligent |
| --- | --- | --- |
| Motivation | Pass. A rare disease made a raw accuracy a lie. | Pass. Same sentence. |
| Use | Pass. Doctors and spam filters need the count. | Pass. |
| Procedure | Pass. Divide true flags by every flag. Work: 3 of 12. | Pass. |
| Core | Pass. That chance is not the test's accuracy. | Pass. |
| Verdict | Acquired | Acquired |

Low-attention trace. The tally "1 true, 5 false." is what the page draws after the script runs. The kicker uses the word theorem, so the rater marks it not understood and the budget drops, and the following sentences are still short enough to be read. Start 36. Viewport prose 62, not a wall.

| Block | Words | Understood | Interest | Budget after |
| --- | --- | --- | --- | --- |
| Bayes' theorem · a crowd you can retune | 8 | 0 | 0 | 20 |
| When a yes is still probably no | 7 | 1 | 1 | 25 |
| A rare disease made a raw accuracy a lie. | 9 | 1 | 1 | 28 |
| 1 true, 5 false. | 4 | 1 | 2 | 48 |
| Doctors and spam filters both need this count. | 8 | 1 | 1 | 52 |
| Divide true flags by every flag. | 6 | 1 | 1 | 58 |
| That chance is not the test's accuracy. | 7 | 1 | 0 | 51 |
| 1 / 6 | 3 | 1 | 2 | 72 |
| True flag: sick | 3 | 1 | 0 | 69 |
| False flag: healthy | 3 | 1 | 0 | 66 |
| Ring only: not flagged | 4 | 1 | 0 | 62 |
| Clinic | 1 | 1 | 1 | 73 |
| Mailbox | 1 | 1 | 1 | 84 |
| How many of the 100 are sick 1 of 100 | 10 | 1 | 0 | 74 |
| Of those, the percent the test catches 100% | 8 | 1 | 1 | 78 |
| Of the rest, the percent who are flagged anyway 5% | 10 | 1 | 0 | 68 |
| Rare illness | 2 | 1 | 1 | 78 |
| Common illness | 2 | 1 | 1 | 88 |
| Spam folder | 2 | 1 | 1 | 98 |

The four gates are in the trace before the budget is spent on the controls. The page now shows a crowd of dots you retune, with the rare-case count, the two jobs, the division, and the overturned accuracy slogan in separate short lines.

## Audit

The Examiner wrote the bars before the new candidates. The Auditor rejected the previous draft.

Rejected: a rare case makes a raw accuracy misleading; name a medical test or a spam filter; divide true flags by every flag; the fresh work is 3 of 12; a yes is not the test's accuracy.

Reason: a reader can pass by counting flags. They never need the inverse problem Bayes and Laplace posed, a prior, a likelihood, a posterior, the formula P(A|B) = P(B|A) P(A) / P(B), arithmetic in probabilities, or updating the prior. That is not acquisition of Bayes' theorem.

Approved: the cause given the effect; a job that wants the chance after the evidence; the formula, with prior, likelihood, and posterior, and the fresh posterior 9/58; the likelihood is not the posterior, and the posterior becomes the next prior.

## Expert gates

Every older candidate, including the previous live essay, failed the frozen bars. The Skimmer and the Reader both missed the formula and the inverse problem, so both verdicts are did not understand: `room`, `letter`, `build`, `studio`, `flags`, `essay`, `problems`.

| Candidate | Medium | Skimmer | Reader |
| --- | --- | --- | --- |
| Older seven | Mixed | Did not understand | Did not understand |
| `inverse` | Essay | Acquired | Acquired |
| `clinic` | Dialogue | Acquired | Acquired |

`inverse` and `clinic` both carry the history, the formula, the worked 0.01 case, and the update rule. The fresh work, for both, is P(flag) = 0.018 + 0.098 = 0.116, then 0.018 / 0.116 = 9/58. Depth is the same. `inverse` reaches the four gates in fewer words (173 against 194), so it wins.

The live page is that essay. The medium is still an essay. The page changed.

Skimmer trace, not a wall (30 words in view), end budget 43. The read includes the 1-in-100 disease, doctors and spam filters, prior, likelihood, posterior, the formula, the 0.0595 division, Bayes and Laplace needing the cause given the effect, the next prior, and the likelihood not being that later chance.

## Isolation

The Examiner wrote `exam/assessment.json` from the name Bayes' theorem only. The Designer did not open that directory. The analysis below is the Designer's, and the pages were built from it.

The Auditor rejected a counting procedure, and rejected a later draft that listed properties and never said what Bayes' theorem is. The approved exam includes a definition gate and a sealed probability calculation. The full wording is in `exam/`, not here.

## Blind candidates

| Candidate | Medium | Skimmer | Reader |
| --- | --- | --- | --- |
| Older pages, including `inverse` and `clinic` | Mixed | Did not understand. They lack Price in 1763, or the named theorem, or both. | Did not understand. |
| `cause` | Essay | Acquired | Acquired |
| `card` | Sheet | Did not understand. The card is a wall. | Acquired. The sheet states the theorem and the formula. |
| `price` | Dialogue | Did not understand. No formula and no statement of the theorem. | Did not understand. |

`cause` wins. The live page changed. It is still an essay. The sentence that states the concept is: "Bayes' theorem, which is that quotient, turns the probability of the evidence given a cause into the probability of the cause given the evidence." The 1 in 3 is then tied to that theorem.

## Standalone definition

This round the live page is the series `sessions`. The Skimmer acquired it; the worksheet `slips` did not, because doctors and spam filters never entered the trace. The definition sentence is: "Bayes' theorem, which is P(H given E) equals P(E given H) times P(H) divided by P(E), turns evidence into the cause."

## Round 2. What the result is for

The Designer did not open `exam/`. The analysis: Bayes' theorem is the rule that turns how likely the evidence was, given a cause, into how likely the cause is, given the evidence. A newcomer lacks the direction of that probability. The obvious mistake is to treat the accuracy as the answer. Understood means they can say the named quotient, why Price and Laplace needed the reverse direction, where a doctor or a spam filter uses the posterior, how to multiply the prior by the likelihood and divide by both ways the evidence arises, and that the posterior is the next prior.

Refused: another two-sitting series. The previous series put the whole lesson on the first screen. A story, a printable sheet, and a dialogue were built instead.

| Candidate | Medium | Skimmer | Reader |
| --- | --- | --- | --- |
| Previous live series | Series | Did not understand. Wall, 120 words in view. | Did not understand. The definition does not say how likely the cause is. |
| `ward` | Story | Acquired | Acquired |
| `poster` | Sheet | Did not understand. Price is named and Laplace is not. | Did not understand. Same gap. |
| `letters` | Dialogue | Did not understand. Stopped before the product 0.016. | Acquired |

`ward` wins. The definition sentence is: "Bayes' theorem, which is P(H given E) equals P(E given H) times P(H) divided by P(E), is how likely the cause is given the evidence."

Skimmer trace, not a wall (54 words in view), end budget 25, 131 words read. The trace includes the plain definition, Price in 1763 and Laplace's reversal, doctors and spam filters, the prior times the likelihood, the division, the two directions, and the next prior. The fresh case was worked from that procedure and matched the sealed result.

## Round 3. A gloss is not the word mean

The Designer did not open `exam/`. The round 2 story already stated how likely the cause is. An essay, a worksheet, and an interactive page were set against it. The illustration on the story restated the illness and did not add a gate.

| Candidate | Medium | Skimmer | Reader |
| --- | --- | --- | --- |
| `ward` | Story | Acquired | Acquired |
| `night` | Essay | Acquired | Acquired |
| `bench` | Worksheet | Did not understand. No Laplace. | Did not understand. |
| `knob` | Interactive | Did not understand. Stopped before the product. | Acquired |

`night` wins on the word tie, 121 against 131, at the same depth. The definition sentence is unchanged: "Bayes' theorem, which is P(H given E) equals P(E given H) times P(H) divided by P(E), is how likely the cause is given the evidence."

## Round 4. Analysis

For evidence that can occur, the chance of a proposed cause afterwards is its share of the evidence, found by weighting its starting chance by how readily it produces that evidence and normalizing.

A newcomer may have only one word, accuracy, for several fractions with different denominators. They need to distinguish a test on sick people from an inquiry about positive people. I want them to name Bayes' theorem and state the conditional formula, describe the old inverse problem, interpret both a lab flag and a junk filter, compute both routes into the evidence on unfamiliar probabilities and use the updated chance again. A high hit rate alone cannot settle the diagnosis.

### Candidates

Try changing the clinic population first. Holding the two test rates fixed isolates the cause of the reversal. Compare an interactive census (roster), a paper calculation (triage) and a conversation about a filter (inbox). The Fourier essay's single static assertion leaves the competing denominators invisible. The retired studio's one changing canvas would erase the first group before a comparison could be made.

### Audit continuity

This comparison keeps the Examiner and Auditor decisions recorded under Isolation and the subsequent definition revisions. The assessment at 3416151 predates every new design. The Designer worked from the concept, the public process and earlier public records, leaving the exam directory closed until grading. The divergence references are the live Fourier essay and the studio at f424015.

### Results of round 4

The first row is the previous live essay. Counts come from Chromium at 1280 × 720 via `tools/learner-capture.mjs` and `readTrace` in `tools/budget.mjs`. The first count is visible prose. The second includes only read and worked words, including controls. The Reader used the full capture and exercise work. These are simulated learners. The Grader judged meaning by hand against the existing bars.

Depth is in definition, motivation, use, procedure, core order. One sequence applies to both learners unless separated by a slash (Skimmer first). Any miss decides the verdict.

| Candidate | Medium | Visible / read | Skimmer | Reader | Depth | Evidence and gaps |
| --- | --- | ---: | --- | --- | --- | --- |
| [night](candidates/night/index.html) | essay | 44 / 121 | Acquired | Acquired | solid, solid, solid, rich, solid | The inverse problem and two jobs are named, but I get little help distinguishing their reference groups. |
| [triage](candidates/triage/index.html) | problems | 62 / 180 | Acquired | Acquired | solid, rich, solid, rich, rich | I can circle slips and reverse the fraction. The spam clue is mentioned without showing how its two groups differ. |
| [inbox](candidates/inbox/index.html) | dialogue | 59 / 169 | Acquired | Acquired | solid, rich, solid, rich, rich | The receipt calculation makes false flags plausible. The doctor gets just an analogy. |
| [roster](candidates/roster/index.html) | interactive | 64 / 297 | Acquired | Acquired | solid, rich, rich, rich, rich | I can predict how a change in prevalence moves the result and explain the two sources of flagged mail as well as the two clinic groups. |

#### Grader's reconstruction

I can ask for the probability of disease given a flag by multiplying the prior by the likelihood and dividing by the total chance of a flag. For positive evidence probability the denominator includes both routes, so holding the hit rate fixed leaves room for a different answer. I can use that answer as the next prior. Price's publication and the extension by Laplace address the reverse of predicting observations from a known cause.

For the transfer I multiplied the prior by the likelihood, added the complement times the false-alarm rate to obtain the evidence probability, then divided the first product by this total. I checked the quotient exactly as a fraction. The procedure notes apply to each trace with a passing procedure. The fresh prompt and result stay out of this record.

### Winner and what lost

The two populations make different predictions with the same test. I can explain why a frequent word in junk mail can still produce mostly legitimate matches. Both jobs have a mechanism here. The shorter rivals carry the calculation but leave one job as a label or an analogy. No click was credited to the Skimmer.

### Medium for round 4

Interactive. The live page is [the selected candidate](candidates/roster/index.html) with relative paths adjusted.

#### Rubric review

- Skimmer (1280 and 390), 2/2. I can say why the same test yields two fractions.
- Visual and interaction (1280 and 1024), 2/2. The plus and the square carry different facts. Switching groups changes both the count and the fraction.
- Information architecture (1280), 2/2. The calculation below the changing roster identifies its own population.
- Mobile (390), 2/2. I can toggle either way. The result sits below the grid and can require a short scroll.

#### Winning Skimmer trace

Initial budget 36. U is understood, I is interest. Rows follow the measured reading order.

| Block | Words | U | I | Budget after | Action |
| --- | ---: | ---: | ---: | ---: | --- |
| What does a positive test mean? | 6 | 1 | 1 | 42 | read |
| A doctor tests 100 people. The test flags 80% with the disease and 10% without it. | 16 | 1 | 2 | 50 | read |
| Change how common the disease is. | 6 | 1 | 1 | 56 | read |
| Each mark represents one person. Squares have the disease. A plus means a positive test. | 15 | 1 | 1 | 53 | read |
| 10 sick | 2 | 1 | 1 | 63 | read |
| 50 sick | 2 | 1 | 1 | 73 | read |
| 8 true positives + 9 false alarms = 17 positive tests. | 11 | 1 | 2 | 86 | read |
| Of those 17, 8 have the disease. That’s about 47%. | 10 | 1 | 2 | 100 | read |
| Which group are we counting? | 5 | 1 | 1 | 107 | read |
| With 10 sick people, 8 of 10 sick people test positive. | 11 | 1 | 2 | 120 | read |
| Turn the question around. Only 8 of 17 positives are sick. | 11 | 1 | 2 | 133 | read |
| P means probability. Let H mean disease and E a positive test. Read the bar &#124; as “given”. | 18 | 1 | 1 | 127 | read |
| Bayes' theorem is a rule for how likely H is given evidence E: P(H&#124;E) equals P(E&#124;H) × P(H) divided by P(E), when P(E) is positive. | 25 | 1 | 1 | 114 | read |
| Multiply the prior P(H) = 10% by the likelihood P(E&#124;H) = 80%. That gives 8%. | 15 | 1 | 2 | 123 | read |
| Add false alarms from the other 90%: P(E) = 8% + 90% × 10% = 17%. | 16 | 1 | 2 | 131 | read |
| Divide 8% by 17%. The posterior, which is the updated chance of disease, is about 47%. | 16 | 1 | 2 | 139 | read |
| With 50 sick people instead, the same test gives 40 true positives and just 5 false alarms. | 17 | 1 | 2 | 146 | read |
| More disease means fewer healthy people to flag by mistake. That’s why the chance jumps from 47% to 89%. | 19 | 1 | 1 | 139 | read |
| That posterior is a new prior for the next observation. Use test rates appropriate to this group. | 17 | 1 | 0 | 122 | read |
| Why run the calculation backwards? | 5 | 1 | 0 | 117 | read |
| Given a coin’s bias, you can predict heads. Can a count of heads reveal the bias? | 16 | 1 | 1 | 113 | read |
| In 1763 Richard Price published Bayes’ work on this inverse problem. Laplace generalized the method. | 15 | 1 | 0 | 98 | read |
| A spam filter asks how likely spam is given a word. Even a frequent spam word can appear in many more ordinary messages. | 23 | 1 | 1 | 87 | read |

## Round 5. Analysis

### Audit and scope

The Round 4 winner at `28fe57a` is the control. The earlier Examiner and Auditor decisions and the reading protocol stand. The same author designed and graded this round after seeing the exams during Round 4. This is an unblinded comparison with simulated learners. It cannot establish independent transfer. The divergence references are the current Fourier dialogue and the retired studio at `f424015`.

### Candidates and learning goals

For evidence with positive probability, the chance of a hypothesis after observation is the share of all routes to the observation that pass through that hypothesis.

A beginner may know percentages but quietly change the group that counts as the whole. Success means stating the named quotient, explaining why prediction had to be reversed, using that distinction with tests and filters, calculating from probabilities in a new setting and predicting how the next update changes when the prior changes.

Try an illustrated story about a second positive (repeat), a pencil exercise with parcel scans (sorting) and a dialogue about an alarm (dispatch). A second pass through the same population could make updating more concrete than changing clinics. The live Fourier exchange leaves phase to the prose. Here I want the changing reference group visible. The studio's single changing view would erase the first result.

### Round 5 results

The first row is the incumbent. Visible words count opening prose at 1280 × 720. Read words include controls and completed exercises. Depth runs in definition, motivation, use, procedure, core order. One sequence applies to both learners unless a slash separates the Skimmer from the Reader.

| Candidate | Medium | Visible / read | Skimmer | Reader | Depth | Evidence |
| --- | --- | ---: | --- | --- | --- | --- |
| [roster](candidates/roster/index.html) | interactive | 64 / 297 | Acquired | Acquired | solid, rich, rich, rich, rich | I can compare two clinics at fixed test rates. I know to carry the posterior forward but have no worked retest. |
| [sorting](candidates/sorting/index.html) | problems | 46 / 174 | Acquired | Acquired | solid, solid, rich, rich, rich | The two piles give me 15 damaged parcels among 50 flags. I can translate that into probabilities. The historical reversal has no worked-out question of its own. |
| [dispatch](candidates/dispatch/index.html) | dialogue | 65 / 180 | Acquired | Acquired | solid, solid, rich, rich, rich | I can distinguish alarms per leak from leaks per alarm. The history names who reversed the calculation but never gives a specific historical puzzle. |
| [repeat](candidates/repeat/index.html) | story | 55 / 266 | Acquired | Acquired | solid, rich, rich, rich, rich | The coin example gives me both the old prediction and the inverse question. I can actually perform a second update and explain why a duplicate report contributes nothing. |

#### Grader's account of the winner

I can find how likely a hypothesis is given evidence by dividing its joint probability with the evidence by the chance of the evidence. In the clinic both groups can produce positives, so the detection rate answers a different question. I can use the same distinction to interpret a spam flag. Price's publication of Bayes and the later extension by Laplace make sense once I ask whether heads counts can reveal an unknown bias.

I computed the joint probability as prior times likelihood. I added the complement's contribution to obtain the marginal, then divided the first product by that sum and reduced the fraction. I checked the calculation against the unchanged assessment. Its prompt and result stay outside this record.

### Winner and what lost

The two clinic pages tie on depth. The retest reaches the history at word 244, compared with 274 for the roster. The second use appears at 266 versus 297. The retest gives a concrete second prior and states when its rates apply. The other approaches are shorter but supply less historical context.

### Medium for round 5

Illustrated story. The live capture matches [repeat](candidates/repeat/index.html) in full text and reading trace.

#### Review at the three viewports

- Skimmer, 2/2. I can identify which people enter the second test.
- Visual and interaction, 2/2. The two rows retain the same labels as the counts shrink. I can follow the healthy row without using color.
- Information architecture, 2/2. The table comes before the conditional notation, and the inverse problem follows the calculation.
- Mobile, 2/2. The three counts fit across the phone. The opening is close to the wall at 77 words.

#### Round 5 Skimmer trace

The opening budget is 36. U means understood and I means interest. These are the captured blocks in measured order, including controls before any clicks.

| Block | Words | U | I | Budget after | Action |
| --- | ---: | ---: | ---: | ---: | --- |
| Two positives, two different chances | 5 | 1 | 1 | 43 | read |
| Dr Rao tests 1,000 people. Of these, 100 have the disease. | 11 | 1 | 2 | 56 | read |
| The test flags 90% of sick people and 10% of healthy people. | 12 | 1 | 2 | 68 | read |
| She retests only the positives. Assume the same rates still hold within each group. | 14 | 1 | 0 | 54 | read |
| Of 180 positives, 90 are sick. Of 90 double positives, 81 are sick. | 13 | 1 | 2 | 65 | read |
| Why did the chance change? | 5 | 1 | 0 | 60 | read |
| The test catches 90% of sick people. But only 50% of the first positives have the disease. | 17 | 1 | 2 | 67 | read |
| Each round keeps 9 in 10 sick people and only 1 in 10 healthy people. | 15 | 1 | 2 | 76 | read |
| Write H for disease, E for a positive and P for probability. Read &#124; as “given”. | 16 | 1 | 1 | 72 | read |
| Bayes' theorem is a rule for how likely H is given evidence E: P(H&#124;E) equals P(E&#124;H) × P(H) divided by P(E), for P(E) > 0. | 25 | 1 | 1 | 59 | read |
| Multiply the prior P(H) = 10% by the likelihood P(E&#124;H) = 90%. That gives 9%. | 15 | 1 | 2 | 68 | read |
| Add false positives: P(E) = 9% + 90% × 10% = 18%. | 12 | 1 | 2 | 80 | read |
| Divide 9 by 18. The posterior is a 50% chance of disease. | 12 | 1 | 2 | 92 | read |
| That becomes the next prior. Divide 50% × 90% by (50% × 90% + 50% × 10%) to get 90%. | 20 | 1 | 1 | 84 | read |
| Copying the first report would add no evidence. The second test needs its own rates among first positives. | 18 | 1 | 1 | 78 | read |
| Which way does the question run? | 6 | 1 | 0 | 72 | read |
| A known coin bias predicts head counts. Could the counts reveal the bias? | 13 | 1 | 1 | 71 | read |
| In 1763 Richard Price published Bayes’ work on that inverse problem. Laplace generalized the method. | 15 | 1 | 0 | 56 | read |
| A spam filter likewise needs the chance of spam given a word. Counting how often spam contains that word misses ordinary mail. | 22 | 1 | 1 | 46 | read |
