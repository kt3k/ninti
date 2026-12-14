/**
 * Canonical concept list for the landing page.
 * `legacy: true` marks a pre-zero-base page that still uses the retired studio.
 * Slugs must match concepts/<slug>/.
 */

export const stageRoles = [
  { id: "hook", role: "Notice" },
  { id: "intuition", role: "Explore" },
  { id: "bridge", role: "Name" },
  { id: "formal", role: "Connect" },
  { id: "predict", role: "Predict" },
  { id: "transfer", role: "Apply" },
];

export const concepts = [
  {
    slug: "bayes",
    title: "Two positives, two different chances",
    question: "What does a second positive change?",
    name: "Bayes' theorem",
    tag: "Tests",
    domain: "Probability",
    order: 1,
    level: "Uses percentages",
    minutes: 4,
    next: "central-limit",
    related: ["derivative", "fourier"],
    synthesis: "The updated chance becomes the starting point for the next piece of evidence.",
    topics: ["Test", "Retest", "Prior", "Likelihood", "Update", "Spam"],
    legacy: false,
  },
  {
    slug: "central-limit",
    title: "Where does the bell come from?",
    question: "Where does the bell come from?",
    name: "The central limit theorem",
    tag: "Averages",
    domain: "Probability",
    order: 2,
    level: "Builds on counting",
    minutes: 5,
    next: "derivative",
    related: ["bayes", "eigenvectors"],
    synthesis: "For large independent samples from one population with finite positive variance, the mean is approximately normal with spread sigma divided by the square root of the sample size.",
    topics: ["Batch", "Skew", "Spread", "Polls", "Coins"],
    legacy: false,
  },
  {
    slug: "derivative",
    title: "Is every hilltop level?",
    question: "Is every hilltop level?",
    name: "The derivative",
    tag: "Slopes",
    domain: "Calculus",
    order: 3,
    level: "Uses basic algebra",
    minutes: 4,
    next: "eigenvectors",
    related: ["bayes", "fourier"],
    synthesis: "At a smooth crest the slope is zero. At a sharp peak the two sides can disagree.",
    topics: ["Slope", "Step", "Limit", "Crest", "Tangent"],
    legacy: false,
  },
  {
    slug: "eigenvectors",
    title: "Can a flip preserve a line?",
    question: "Can a flip preserve a line?",
    name: "Eigenvectors",
    tag: "Arrows",
    domain: "Linear algebra",
    order: 4,
    level: "Uses coordinates",
    minutes: 5,
    next: "fourier",
    related: ["derivative", "central-limit"],
    synthesis: "A negative factor reverses an eigenvector along its line.",
    topics: ["Scale", "Flip", "Determinant", "Directions", "Modes"],
    legacy: false,
  },
  {
    slug: "fourier",
    title: "What does phase tell us?",
    question: "What does phase tell us?",
    name: "The Fourier transform",
    tag: "Waves",
    domain: "Signals",
    order: 5,
    level: "Uses waves and calculus",
    minutes: 6,
    next: "bayes",
    related: ["derivative", "eigenvectors"],
    synthesis: "At each frequency, a complex sum records both strength and phase.",
    topics: ["Click", "Frequency", "Phase", "Integral", "Heat"],
    legacy: false,
  },
];

export function conceptBySlug(slug) {
  return concepts.find((concept) => concept.slug === slug) || null;
}
