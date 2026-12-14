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
    title: "What does a positive test mean?",
    question: "What does a positive test mean?",
    name: "Bayes' theorem",
    tag: "Tests",
    domain: "Probability",
    order: 1,
    level: "Uses percentages",
    minutes: 4,
    next: "central-limit",
    related: ["derivative", "fourier"],
    synthesis: "To interpret a positive test, count both ways to get a positive result.",
    topics: ["Test", "Two groups", "Prior", "Likelihood", "Update", "Spam"],
    legacy: false,
  },
  {
    slug: "central-limit",
    title: "The factory with two readings",
    question: "How can zeros and ones make a bell curve?",
    name: "The central limit theorem",
    tag: "Averages",
    domain: "Probability",
    order: 2,
    level: "Builds on counting",
    minutes: 5,
    next: "derivative",
    related: ["bayes", "eigenvectors"],
    synthesis: "Averages of independent readings from one population with finite variance cluster around its mean.",
    topics: ["Flashes", "Batches", "Spread", "Polls", "Coins"],
    legacy: false,
  },
  {
    slug: "derivative",
    title: "How fast at exactly 3 seconds?",
    question: "How fast at exactly 3 seconds?",
    name: "The derivative",
    tag: "Slopes",
    domain: "Calculus",
    order: 3,
    level: "Uses basic algebra",
    minutes: 4,
    next: "eigenvectors",
    related: ["bayes", "fourier"],
    synthesis: "The slope at one point is the limit of slopes across shrinking intervals, when that limit exists.",
    topics: ["Time", "Slope", "Limit", "Tangent", "Crest"],
    legacy: false,
  },
  {
    slug: "eigenvectors",
    title: "Which arrows stay on their line?",
    question: "Which arrows stay on their line?",
    name: "Eigenvectors",
    tag: "Arrows",
    domain: "Linear algebra",
    order: 4,
    level: "Uses coordinates",
    minutes: 5,
    next: "fourier",
    related: ["derivative", "central-limit"],
    synthesis: "A map can scale an arrow along its line, even reversing it or shrinking it to zero.",
    topics: ["Map", "Scale", "Determinant", "Reversal", "Modes"],
    legacy: false,
  },
  {
    slug: "fourier",
    title: "What pitch is a single click?",
    question: "What pitch is a single click?",
    name: "The Fourier transform",
    tag: "Waves",
    domain: "Signals",
    order: 5,
    level: "Uses waves and calculus",
    minutes: 6,
    next: "bayes",
    related: ["derivative", "eigenvectors"],
    synthesis: "A single pulse can contain a continuous range of frequencies.",
    topics: ["Pulse", "Frequency", "Phase", "Integral", "Heat"],
    legacy: false,
  },
];

export function conceptBySlug(slug) {
  return concepts.find((concept) => concept.slug === slug) || null;
}
