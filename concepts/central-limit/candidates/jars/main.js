import { distribution, presetWeights, sampleMean } from "../../../../assets/js/math.js";

const crowd = distribution(presetWeights("skew"));
let n = 24;
const count = document.getElementById("count");
let seed = 3;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}
document.getElementById("more").addEventListener("click", () => {
  const sample = sampleMean(crowd.values, crowd.probs, 40, rand);
  n += 1;
  count.textContent = `Average ${n} landed at ${sample.mean.toFixed(1)}, near the crowd's center of ${crowd.mean.toFixed(1)}. The bell is thinner than a pile of 5-draw averages.`;
});
