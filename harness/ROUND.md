# Round log

One iteration after the exam was isolated. The Examiner again saw only the concept name. The Designer did not open `exam/`. The Grader compared both.

## Harness

The definition gate was too easy to satisfy with a pointer, and a "which" clause with no main verb could still hold the formula. A definition sentence now has to be a complete sentence. The central limit line was rewritten so the theorem itself is the subject of "says". Live sentences said "which is that quotient", "this rule", and "is that limit", and the formula sat in an earlier line. A definition now has to stand alone: the name, what it is, and the formula or operation, in that same sentence. `tools/check.mjs` rejects a definition bar, and a live page, that names the concept without the formula in that text. "Central limit" no longer counts as the word "limit".

Essays had been winning because a sheet was scored as one glance even when later lines sat below the fold. An essay could hide the same lesson under a tall first screen. That rule is gone. A sheet uses the viewport wall, like an essay. A crowded first screen still bounces. This round's winners are a series or a worksheet, not an essay.

## Verdicts

Older pages, including the previous live essays, fail the standalone definition for both the Skimmer and the Reader.

| Concept | Candidate | Medium | Skimmer | Reader |
| --- | --- | --- | --- | --- |
| Bayes | consult | Dialogue | Acquired | Acquired |
| Bayes | sessions | Series | Acquired | Acquired |
| Bayes | slips | Worksheet | Did not understand. No doctor or spam filter in the trace. | Acquired |
| Fourier | pulse-talk | Dialogue | Acquired | Acquired |
| Fourier | sittings | Series | Acquired | Acquired |
| Fourier | bench | Worksheet | Acquired | Acquired |
| Eigenvectors | axes-talk | Dialogue | Did not understand. The quarter turn was never reached. | Acquired |
| Eigenvectors | sittings | Series | Acquired | Acquired |
| Eigenvectors | slips | Worksheet | Acquired | Acquired |
| Derivative | walk | Dialogue | Acquired | Acquired |
| Derivative | sittings | Series | Acquired | Acquired |
| Derivative | slips | Worksheet | Acquired | Acquired |
| Central limit | pollster | Dialogue | Acquired | Acquired |
| Central limit | sittings | Series | Acquired | Acquired |
| Central limit | slips | Worksheet | Acquired | Acquired |

Where several candidates were acquired, the shorter trace won. Bayes `sessions` (120 words of reading), Fourier `sittings` (86), eigenvectors `sittings` (100), derivative `slips` (103), central limit `slips` (109). The Grader did separate new candidates: two Skimmers stopped before a required sentence, and the acquired pages still separated by length.

## Round 2

The standalone sentences were grammatical and still said too little. Bayes ended at "turns evidence into the cause." Fourier ended at "returns F(omega)." The derivative ended at "is f prime of a." A reader who had only that sentence could not say what the result was for.

### Harness

The definition gate now requires a plain account of the result in the same sentence as the name and the formula. `statesPurpose` in `tools/definition.mjs` rejects a main clause that never says what the result means. The Grader uses the definition sentence alone for that gate. The Examiner rewrote the definition bars from the concept names. The Auditor rejected "turns evidence into the cause," "returns F(omega)," and "is f prime" as bars a reader could pass without being able to say what the operation does.

### Verdicts

The previous series put the whole sitting on the first screen. Capture measured 120, 86, and 100 words in view, so those three live pages were walls. The derivative worksheet was not a wall, and it failed the new definition gate. The central-limit worksheet already stated the plain result and was the shortest acquired trace.

| Concept | Candidate | Medium | Skimmer | Reader |
| --- | --- | --- | --- | --- |
| Bayes | sessions (previous live) | Series | Did not understand. Wall, 120 words in view. | Did not understand. The definition never says how likely the cause is. |
| Bayes | ward | Story | Acquired | Acquired |
| Bayes | poster | Sheet | Did not understand. No Laplace and no reversal. | Did not understand. Same gap. |
| Bayes | letters | Dialogue | Did not understand. Stopped before the product. | Acquired |
| Fourier | sittings (previous live) | Series | Did not understand. Wall, 86 words in view. | Did not understand. The definition returns a symbol and does not say what it is. |
| Fourier | flare | Story | Acquired | Acquired |
| Fourier | plate | Sheet | Did not understand. The integral is never said to cover every frequency. | Did not understand. Same gap. |
| Fourier | booth | Dialogue | Did not understand. Stopped before the worked pulse. | Acquired |
| Eigenvectors | sittings (previous live) | Series | Did not understand. Wall, 100 words in view. | Acquired |
| Eigenvectors | span | Story | Acquired | Acquired |
| Eigenvectors | slate | Sheet | Did not understand. No quarter turn, and no reason a generic basis fails. | Did not understand. Same gaps. |
| Eigenvectors | voices | Dialogue | Did not understand. Stopped before the determinant. | Acquired |
| Derivative | slips (previous live) | Worksheet | Did not understand. The definition names f prime and not the slope. | Did not understand. Same sentence. |
| Derivative | hill | Story | Acquired | Acquired |
| Derivative | leaf | Sheet | Did not understand. No Newton and no Leibniz. | Did not understand. Same gap. |
| Derivative | road | Dialogue | Did not understand. Stopped before the expansion. | Acquired |
| Central limit | slips (live) | Worksheet | Acquired | Acquired |
| Central limit | coins | Story | Acquired | Acquired |
| Central limit | chit | Sheet | Did not understand. Stopped before de Moivre. | Acquired |
| Central limit | clerks | Dialogue | Did not understand. The definition line is 33 words, so it is not understood, and the history is never reached. | Acquired |

`ward`, `flare`, `span`, and `hill` replace the live pages. `slips` stays for the central limit theorem: both it and `coins` were acquired at the same depth, and `slips` reached the gates in 118 words against 128. The fresh examples were worked from the pages' procedures and matched the sealed results. Those results are not copied here.

The central limit definition is marked understood only because the word "mean" is treated as a gloss for "theorem." A speaker's name on that same sentence pushes it over 32 words and the Skimmer drops it. That is the weakness the next round has to fix.

## Round 3

### Harness

`tools/budget.mjs` no longer treats the noun "mean" as a gloss. A gloss is "means," "called," "is a," "is an," or "which is." With that change the live central-limit sentence, which says "theorem" and then "the mean of n independent samples," is not understood. The Skimmer pays the confusion penalty and stops before the division. The other four live definitions already gloss their formal words with "which is," so their traces do not move.

### Verdicts

New candidates against the round 2 winners. The essays repeat the gates without the illustration, which restated a sentence the prose already had. On a depth tie the shorter trace wins. The central-limit worksheet no longer survives the Skimmer.

| Concept | Candidate | Medium | Skimmer | Reader |
| --- | --- | --- | --- | --- |
| Bayes | ward (previous live) | Story | Acquired | Acquired |
| Bayes | night | Essay | Acquired | Acquired |
| Bayes | bench | Worksheet | Did not understand. No Laplace and no reversal. | Did not understand. Same gap. |
| Bayes | knob | Interactive | Did not understand. Stopped before the product. | Acquired |
| Fourier | flare (previous live) | Story | Acquired | Acquired |
| Fourier | once | Essay | Acquired | Acquired |
| Fourier | sums | Worksheet | Did not understand. The integral is never said to cover every frequency. | Did not understand. Same gap. |
| Fourier | scope | Interactive | Did not understand. Stopped before the worked pulse. | Acquired |
| Eigenvectors | span (previous live) | Story | Acquired | Acquired |
| Eigenvectors | axis | Essay | Acquired | Acquired |
| Eigenvectors | detour | Worksheet | Did not understand. No Euler, no Cauchy, and no quarter turn. | Did not understand. Same gaps. |
| Eigenvectors | dial | Interactive | Did not understand. Stopped before the determinant. | Acquired |
| Derivative | hill (previous live) | Story | Acquired | Acquired |
| Derivative | instant | Essay | Acquired | Acquired |
| Derivative | rise | Worksheet | Did not understand. No Newton and no Leibniz. | Did not understand. Same gap. |
| Derivative | meter | Interactive | Did not understand. Stopped before the expansion. | Acquired |
| Central limit | slips (previous live) | Worksheet | Did not understand. "Theorem" is not glossed, so the definition is not understood and the division is never reached. | Acquired. The diligent reader still reads the sentence. |
| Central limit | census | Essay | Acquired | Acquired |
| Central limit | draws | Worksheet | Did not understand. No de Moivre and no Laplace. | Did not understand. Same gap. |
| Central limit | watch | Interactive | Did not understand. No Laplace, and the draws are not said to be independent. | Did not understand. Same gaps. |

`night` (121 words), `once` (105), `axis` (113), and `instant` (125) replace the stories, which had the same gates in more words. `census` replaces the central-limit worksheet. The fresh examples were worked again from these procedures and matched the sealed results.

The definition sentences on the live pages are unchanged for the first four concepts. The central limit sentence is now: "The central limit theorem, which is a rule for averages, says independent samples, whatever their distribution, have an approximately normal mean with spread sigma divided by the square root of n."

## Round 4 · Compare three new media with each live essay

The five frozen assessments, reading budget and selection order are unchanged. Each comparison includes the previous winner. Reassessment is stricter about what a learner could reconstruct from the page alone. In particular, a location missing from a definition, an omitted solve after finding the roots, and an unstated integration interval count as gaps. These judgments explain changes relative to the earlier log. They do not represent a change to the simulated reader or a study with real learners.

| Concept | Selected candidate | Medium | Opening words | Read words | Skimmer | Reader |
| --- | --- | --- | ---: | ---: | --- | --- |
| [Bayes](../concepts/bayes/DESIGN.md#round-4-analysis) | roster | Interactive | 64 | 297 | Acquired | Acquired |
| [Central limit](../concepts/central-limit/DESIGN.md#round-4-analysis) | batches | Illustrated story | 45 | 483 | Acquired | Acquired |
| [Derivative](../concepts/derivative/DESIGN.md#round-4-analysis) | interval | Interactive | 62 | 298 | Acquired | Acquired |
| [Eigenvectors](../concepts/eigenvectors/DESIGN.md#round-4-analysis) | blueprint | Printable sheet | 58 | 246 | Acquired | Acquired |
| [Fourier](../concepts/fourier/DESIGN.md#round-4-analysis) | echo | Dialogue | 51 | 331 | Acquired | Acquired |

These are full trace lengths. None of the winners required a length tie-break. Each design record includes the losing verdicts, the depth notes and the selected trace. The exercises in the comparison were worked using the operations in the budget module. No interactive state was required to pass. The five live captures matched the selected candidates in full text and reading trace after promotion.

The Designer and Grader worked in sequence. The current exams were first opened after the draft candidates were frozen. Following grading, a separate Designer with no grading context revised the central-limit candidates and replaced a Fourier draft whose example coincided with the transfer task. The final comparison uses new captures of those pages. The live-definition unit test now identifies the named sentence and checks the mathematical content and purpose in that sentence. The previous test searched for specific phrases from the five earlier essays.

## Round 5 · Can a learner make another prediction with fewer words?

All five incumbents at `28fe57a` were captured again and compared with 15 new candidates. The same author designed and graded this round with knowledge of the earlier exams. The five assessments, reading budget, tests and selection order are unchanged. Treat the ratings as an unblinded simulation. A fresh blind evaluation would be needed to establish transfer independently.

| Concept | Previous → selected | Opening words | Previous → selected read words | Skimmer | Reader |
| --- | --- | ---: | ---: | --- | --- |
| [Bayes](../concepts/bayes/DESIGN.md#round-5-analysis) | roster → repeat | 55 | 297 → 266 | Acquired | Acquired |
| [Central limit](../concepts/central-limit/DESIGN.md#round-5-analysis) | batches → skew | 71 | 483 → 294 | Acquired | Acquired |
| [Derivative](../concepts/derivative/DESIGN.md#round-5-analysis) | interval → summit | 50 | 298 → 281 | Acquired | Acquired |
| [Eigenvectors](../concepts/eigenvectors/DESIGN.md#round-5-analysis) | blueprint → fold | 62 | 246 → 240 | Acquired | Acquired |
| [Fourier](../concepts/fourier/DESIGN.md#round-5-analysis) | echo → phasor | 48 | 331 → 279 | Acquired | Acquired |

Both readers passed on the incumbents as well. The top pairs tied on depth. The selected pages reached all five gates earlier, as detailed in the individual design records. The table measures entire Skimmer traces, including controls. These fell from 1,655 to 1,360 words across the five lessons. The model counts a button label but never clicks it. The count says nothing about time spent studying a graph or checking the algebra.

Each proposed winner was promoted with relative paths adjusted. Capturing the five live pages again produced the same text and traces as the candidates. Separate interaction checks covered all batch sizes, both slopes at each distance, and the complex value and phase at each frequency.

To reproduce the comparison, capture the following candidates from the repository root with Bash. Use `readTrace(blocks, medium)` and `diligentRead(fullBlocks)` from `tools/budget.mjs` on each entry. Judge the captured text under `LEARNER.md`.

```bash
node tools/learner-capture.mjs \
  bayes/candidates/{roster,repeat,dispatch,sorting} \
  central-limit/candidates/{batches,heads,precision,skew} \
  derivative/candidates/{interval,drop,laps,summit} \
  eigenvectors/candidates/{blueprint,partners,pairing,fold} \
  fourier/candidates/{echo,delay,rail,phasor}
```
