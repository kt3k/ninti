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
    title: "When a yes is still probably no",
    question: "Why a 90%-accurate test is usually wrong",
    name: "Bayes' theorem",
    tag: "Tests",
    domain: "Probability",
    order: 1,
    level: "No prerequisites",
    minutes: 4,
    next: "central-limit",
    related: ["derivative", "fourier"],
    synthesis: "A yes is only as trustworthy as the crowd the test was counted on.",
    topics: ["Crowd", "Test", "Words", "Count", "Guess", "Mail"],
    legacy: false,
  },
  {
    slug: "central-limit",
    title: "Averages forget the shape you started with",
    question: "Why averages turn into a bell",
    name: "The central limit theorem",
    tag: "Averages",
    domain: "Probability",
    order: 2,
    level: "Builds on counting",
    minutes: 5,
    next: "derivative",
    related: ["bayes", "eigenvectors"],
    synthesis: "Averages forget the starting shape and settle into a bell around the center.",
    topics: ["Draw", "Group", "Words", "Bell", "Guess", "Shop"],
    legacy: false,
  },
  {
    slug: "derivative",
    title: "Steepness, and the area that brings you back",
    question: "Why a curve looks straight up close",
    name: "The derivative",
    tag: "Slopes",
    domain: "Calculus",
    order: 3,
    level: "No prerequisites",
    minutes: 4,
    next: "eigenvectors",
    related: ["bayes", "fourier"],
    synthesis: "Steepness is the local slope, and the area under it is the change in height.",
    topics: ["Zoom", "Walk", "Words", "Area", "Guess", "Hills"],
    legacy: false,
  },
  {
    slug: "eigenvectors",
    title: "Arrows a transform will not turn",
    question: "Find the arrows a stretch will not twist",
    name: "Eigenvectors",
    tag: "Arrows",
    domain: "Linear algebra",
    order: 4,
    level: "No prerequisites",
    minutes: 5,
    next: "fourier",
    related: ["derivative", "central-limit"],
    synthesis: "The arrows that survive a stretch are the ones it will not turn.",
    topics: ["Drag", "Lines", "Words", "Stay", "Guess", "Flip"],
    legacy: false,
  },
  {
    slug: "fourier",
    title: "A signal is a stack of pure tones",
    question: "How a jagged signal becomes pure tones",
    name: "The Fourier transform",
    tag: "Waves",
    domain: "Signals",
    order: 5,
    level: "Builds on waves",
    minutes: 6,
    next: "bayes",
    related: ["derivative", "eigenvectors"],
    synthesis: "A repeating wave is a stack of circles, each with its own size and speed.",
    topics: ["Watch", "Add", "Words", "Sizes", "Guess", "Build"],
    legacy: false,
  },
];

export function conceptBySlug(slug) {
  return concepts.find((concept) => concept.slug === slug) || null;
}
