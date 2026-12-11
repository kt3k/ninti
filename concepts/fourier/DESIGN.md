# The Fourier transform

The live page is the Fourier transform, taught as the series you can compute by hand. The choice is in "Which idea this page is" below. A repeating wave was redesigned from zero. The retired six-stage studio is the `studio` candidate, not the default. Divergence refused to copy the Bayes crowd, and it refused to make the three new pages share one layout.

## Analysis

The essential idea: a repeating wave is a sum of smooth circles (or pure hums) at whole-number speeds. For a wave with a flat top and a jump, the odd speeds do the work and the even speeds stay off. Smaller, faster circles bend a smooth hump toward that shape. Turning one circle's size to zero removes only its wiggle.

A complete novice does not have a reason to believe a corner can come from smooth pieces, or a way to choose which circles belong in a square.

Misconceptions:

- Sharp corners cannot be drawn by adding smooth circles.
- One circle is the whole wave. Another circle cancels it, does nothing, or replaces it.
- Even speeds matter as much as odd ones. Circle 4 should be turned up.

Understood: the novice rejects the corner ban, names the odd speeds for a flat top, predicts what the third circle and a fifth circle do, turns a fast circle off and expects a smoother wave, and leaves circle 4 at size zero.

## Candidates

| Candidate | Kind | First screen |
| --- | --- | --- |
| `gears` | A machine of spinning circles, with a size lever for each speed | The odd-speed rule, the third circle, the fifth, and circle 4 at zero |
| `recipe` | A cookbook card | The ingredient list for a square, including the zeros. What each circle does is the next card |
| `doubt` | A claim, then the reply | The friend's claim that corners cannot come from circles, explicitly unanswered |
| `studio` | Retired six-stage page | One circle and a play button |

## Results

Pre-test, persona only: 0 of 8. Every choice was the misconception, and the explanation said smooth circles cannot draw a corner.

Post-test used `node tools/learner-capture.mjs`. Bounce is the 1280×720 first screen with no click. Diligent is the full text, including text that starts hidden, plus lines after buttons and sliders. Quotes were checked against that capture.

| Candidate | Bounce | Diligent | Total |
| --- | --- | --- | --- |
| gears | 8 | 8 | 16 |
| recipe | 4 | 6 | 10 |
| doubt | 0 | 7 | 7 |
| studio | 0 | 3 | 3 |

`gears` bounce and diligent both quoted the odd speeds, the third circle bending the hump, the smoother wave when a size hits zero, the fifth's extra wiggle, and circle 4 left at zero. The explain item scored 2.

`recipe` bounce got the corners, the odd speeds, and circle 4, and stopped before "what each circle does." The diligent pass reached those later cards but left the corner question at the pre-test True, so it scored 6 rather than 8.

`doubt` bounce kept every pre-test answer. The page says the claim has not been answered yet. The diligent pass, after "Hear the other side," scored 7. The explain item stayed at 1: circles can draw corners, without the odd-and-even reason in the quote.

`studio` bounce is "One circle draws a smooth wave." Nothing there contradicts the persona. The diligent pass found the square's odd sizes and the third circle flattening the top, and missed the rest. Score 3.

No tie-break was needed.

## Transfer cycle

The 16 above is recall. The new instrument asks about a repeating ramp, speed 7, silencing only circle 5, and speed 9. None of those sentences were on the page. The page said a square uses 1, 3, and 5 and that circle 4 stays off.

| | Bounce | Diligent | Total |
| --- | --- | --- | --- |
| Before, same gears page | 2 | 2 | 4 |
| After the rule was generalized | 7 | 7 | 14 |

Before, the learner could silence one circle (2 points, plus the corner claim) and refused the ramp and speed 7, because the page had named only three odds. The lesson now says the shape chooses the list: a square keeps every odd speed, not only the first three, and a ramp keeps every speed, each smaller than the one before. The machine is the same. The answers to the probes are not printed. Each pass is out of 7.

## Winner

`gears` won, 16 to 10. The live page is that candidate. The circles are the activity: you see them stacked and you change a size. The sentences that make the assessment possible sit beside the machine, on the first screen, so a person who does not press Spin still has the idea.

## What lost

`recipe` is a real alternative and a good second. The list of sizes teaches the zeros immediately and withholds the effect of each circle. That is why bounce stopped at 4.

`doubt` is the right shape for a claim you want a reader to doubt, and the wrong shape for a procedure. The first screen repeats the misconception and says it is unanswered. A finisher learns. A glance does not.

`studio` lost for the same reason the Bayes studio lost. The counting, here the choice of circles, is behind the steps. The first screen is one smooth wave. Learner results did not put that format back.

## Which idea this page is

The owner refers to this page as the Fourier transform. The live concept is the transform. The procedure on the page is the series, because that is the computation a newcomer can carry out on a fresh example: for a square, an odd speed gets size 1 divided by that speed, and an even speed stays off. A continuous integral is not that procedure. The last sentence of the lesson names the transform as the same split when the signal does not have to repeat. Teaching only the series, and never saying that, would miss the idea the owner named. Teaching only the integral would leave the newcomer unable to do the work.

## Acquisition cycle

Before, the live `gears` page was a wall: 123 words of prose in the viewport. The low-attention reader left, read nothing, and failed every dimension. Verdict: did not understand.

The diligent reader of that page could say smooth circles draw a corner. The page did not say why anyone added pure tones (heat would not fit one formula), did not name sound or pictures, did not give size as 1 over the speed (only "smaller"), and did not name the transform. All four bars fail. Verdict: did not understand.

| Candidate | Opening | Low-attention |
| --- | --- | --- |
| `gears` | Wall, 123 words | Left. Did not understand. |
| `recipe` | Wall, 81 words | Left. Did not understand. |
| `doubt` | Open, 25 words | The claim is still unanswered. Did not understand. |
| `studio` | Open, 57 words | One circle and a play button. None of the four gates. Did not understand. |
| `tones` | Open, 64 words | Acquired. This is the live page. |

`tones` keeps the dark stack of circles and the size levers. It is the only low-attention acquisition, so it wins. The diligent reader also acquired. Fresh work, both readers: speed 7 is odd, so the size is 1/7; speed 4 is even, so it stays off.

| Dimension | Low-attention | Diligent |
| --- | --- | --- |
| Motivation | Pass. Heat in a bar would not fit one formula. | Pass. |
| Use | Pass. Sound and pictures used the same split. | Pass. |
| Procedure | Pass. Size is 1 over the odd speed; evens stay 0. Work: 1/7, speed 4 off. | Pass. |
| Core | Pass. A jagged wave is still smooth circles, and the transform is that split when the signal need not repeat. | Pass. |
| Verdict | Acquired | Acquired |

Low-attention trace. Start 36. Viewport prose 64, not a wall. No row stopped.

| Block | Words | Understood | Interest | Budget after |
| --- | --- | --- | --- | --- |
| Fourier transform | 2 | 1 | 0 | 34 |
| A signal is a stack of pure tones | 8 | 1 | 1 | 38 |
| Heat in a bar would not fit one formula. | 9 | 1 | 1 | 41 |
| Odds on: 1, 0, 1/3. | 5 | 1 | 2 | 60 |
| Sound and pictures later used the same split. | 8 | 1 | 1 | 64 |
| For a square, size is 1 over the odd speed. Evens stay 0. | 13 | 1 | 2 | 75 |
| A jagged wave is still those smooth circles. The transform is that split when the signal need not repeat. | 19 | 1 | 1 | 68 |
| Spin | 1 | 1 | 1 | 79 |
| Square | 1 | 1 | 1 | 90 |
| One hump | 2 | 1 | 1 | 100 |
| Add a fifth | 3 | 1 | 1 | 109 |
| Circle 1, slow 100 | 4 | 1 | 1 | 117 |
| Circle 2, twice as fast 0 | 6 | 1 | 1 | 123 |
| Circle 3, three times 33 | 5 | 1 | 1 | 130 |
| Circle 4, four times 0 | 5 | 1 | 1 | 137 |
| Circle 5, five times 20 | 5 | 1 | 1 | 144 |

The page is still a bench of spinning circles. The lesson beside it is five short sentences: the heat puzzle, a visible odd-even list, sound and pictures, the 1-over-speed rule, and the jagged wave named as the transform when the signal need not repeat.
