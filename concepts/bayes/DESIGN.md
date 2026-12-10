# Bayes' theorem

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
