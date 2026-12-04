/**
 * Optional shared mathematics. No DOM. Safe to import from node:test.
 * A page may compute on its own. If a formula lives here, it has a test.
 */

export function clamp(x, lo, hi) {
  return Math.min(hi, Math.max(lo, x));
}

/**
 * Natural-frequency counts for a test on a finite crowd.
 * prevalence, sensitivity, and falsePositive are fractions in [0, 1].
 * Counts are rounded to whole people so the picture and the sentence match.
 */
export function bayesCounts({
  prevalence,
  sensitivity,
  falsePositive,
  population = 100,
}) {
  const N = population;
  const sick = clamp(Math.round(clamp(prevalence, 0, 1) * N), 0, N);
  const healthy = N - sick;
  const tp = Math.round(clamp(sensitivity, 0, 1) * sick);
  const fn = sick - tp;
  const fp = Math.round(clamp(falsePositive, 0, 1) * healthy);
  const tn = healthy - fp;
  const positives = tp + fp;
  const negatives = fn + tn;
  const posterior = positives === 0 ? null : tp / positives;
  const prior = sick / N;
  return { N, sick, healthy, tp, fn, fp, tn, positives, negatives, posterior, prior };
}

export const FOURIER_HARMONICS = 12;

/** Signed sine coefficients A_n for n = 1..FOURIER_HARMONICS. */
export function presetCoefficients(preset) {
  const c = new Array(FOURIER_HARMONICS).fill(0);
  if (preset === "sine") {
    c[0] = 1;
  } else if (preset === "square") {
    for (let n = 1; n <= FOURIER_HARMONICS; n += 2) c[n - 1] = 4 / (Math.PI * n);
  } else if (preset === "saw") {
    // (2/π) Σ sin(nθ)/n  =  1 − θ/π  on (0, 2π). A descending ramp.
    for (let n = 1; n <= FOURIER_HARMONICS; n++) c[n - 1] = 2 / (Math.PI * n);
  } else if (preset === "triangle") {
    for (let n = 1; n <= FOURIER_HARMONICS; n += 2) {
      const k = (n - 1) / 2;
      const sign = k % 2 === 0 ? 1 : -1;
      c[n - 1] = sign * (8 / (Math.PI * Math.PI * n * n));
    }
  } else if (preset === "fifth") {
    c[0] = 1;
    if (FOURIER_HARMONICS >= 5) c[4] = 0.45;
  }
  return c;
}

export function fourierValue(coeffs, theta, count = coeffs.length) {
  let sum = 0;
  const nmax = Math.min(count, coeffs.length);
  for (let n = 1; n <= nmax; n++) sum += coeffs[n - 1] * Math.sin(n * theta);
  return sum;
}

export function apply2(a, b, c, d, x, y) {
  return [a * x + b * y, c * x + d * y];
}

function nullVector(a, b, c, d, lambda) {
  const r1x = a - lambda;
  const r1y = b;
  const r2x = c;
  const r2y = d - lambda;
  const candidates = [
    [r1y, -r1x],
    [r2y, -r2x],
    [-r1y, r1x],
    [-r2y, r2x],
  ];
  let best = [1, 0];
  let bestLen = 0;
  for (const [x, y] of candidates) {
    const len = Math.hypot(x, y);
    if (len > bestLen) {
      best = [x / len, y / len];
      bestLen = len;
    }
  }
  if (bestLen < 1e-8) return [1, 0];
  if (best[0] < -1e-8 || (Math.abs(best[0]) <= 1e-8 && best[1] < 0)) {
    best = [-best[0], -best[1]];
  }
  return best;
}

/**
 * Real eigenpairs of a 2×2 matrix [[a, b], [c, d]].
 * `every` is true when the matrix is a scalar multiple of the identity.
 */
export function eigen2(a, b, c, d) {
  const tr = a + d;
  const det = a * d - b * c;
  const disc = tr * tr - 4 * det;
  if (Math.abs(b) < 1e-8 && Math.abs(c) < 1e-8 && Math.abs(a - d) < 1e-8) {
    return {
      tr,
      det,
      disc,
      every: true,
      real: [
        { lambda: a, v: [1, 0] },
        { lambda: a, v: [0, 1] },
      ],
    };
  }
  if (disc < -1e-8) return { tr, det, disc, every: false, real: [] };
  const root = disc <= 0 ? 0 : Math.sqrt(disc);
  const lambdas = disc <= 1e-8 ? [tr / 2] : [(tr + root) / 2, (tr - root) / 2];
  const real = [];
  for (const lambda of lambdas) {
    const v = nullVector(a, b, c, d, lambda);
    const same = real.some((u) => Math.abs(u.v[0] * v[0] + u.v[1] * v[1]) > 0.985);
    if (same) continue;
    real.push({ lambda, v });
  }
  return { tr, det, disc, every: false, real };
}

export function eigenResidual(a, b, c, d, lambda, v) {
  const Av = apply2(a, b, c, d, v[0], v[1]);
  return Math.hypot(Av[0] - lambda * v[0], Av[1] - lambda * v[1]);
}

/** Signed angle from (ax, ay) to (bx, by), in radians. */
export function signedAngle(ax, ay, bx, by) {
  return Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
}

/** Signed stretch (Av · v) / (v · v). Equals λ when v is an eigenvector. */
export function signedScale(vx, vy, wx, wy) {
  const vv = vx * vx + vy * vy;
  if (vv < 1e-12) return 0;
  return (vx * wx + vy * wy) / vv;
}

export const TRAILS = {
  sine: {
    id: "sine",
    name: "Wave",
    fLabel: "sin x",
    fpLabel: "cos x",
    domain: [0, Math.PI * 2],
    f: Math.sin,
    fp: Math.cos,
  },
  roller: {
    id: "roller",
    name: "Roller coaster",
    fLabel: "−½x³ + 1½x",
    fpLabel: "−1½x² + 1½",
    domain: [-2, 2],
    f: (x) => -0.5 * x * x * x + 1.5 * x,
    fp: (x) => -1.5 * x * x + 1.5,
  },
  bump: {
    id: "bump",
    name: "Bell hill",
    fLabel: "e^(−x²)",
    fpLabel: "−2x e^(−x²)",
    domain: [-2.3, 2.3],
    f: (x) => Math.exp(-x * x),
    fp: (x) => -2 * x * Math.exp(-x * x),
  },
};

/** Logarithmic window: t = 0 is `max`, t = 1 is `min`. */
export function mapLogWindow(t, min, max) {
  const u = clamp(t, 0, 1);
  return max * (min / max) ** u;
}

/** Midpoint Riemann sum of fp from lo to hi. */
export function riemann(fp, lo, hi, n) {
  const count = Math.max(1, Math.round(n));
  const width = (hi - lo) / count;
  const rects = [];
  let sum = 0;
  for (let i = 0; i < count; i++) {
    const x0 = lo + i * width;
    const sample = fp(x0 + width / 2);
    sum += sample * width;
    rects.push({ x: x0, width, h: sample });
  }
  return { sum, rects, width };
}

export function distribution(weights) {
  const values = weights.map((_, i) => i);
  let safe = weights.map((w) => Math.max(0, w));
  let total = safe.reduce((s, w) => s + w, 0);
  if (total <= 1e-9) {
    safe = weights.map(() => 1);
    total = safe.length;
  }
  const probs = safe.map((w) => w / total);
  const mean = probs.reduce((s, p, i) => s + p * values[i], 0);
  const variance = probs.reduce((s, p, i) => s + p * (values[i] - mean) ** 2, 0);
  return {
    values,
    weights: safe,
    probs,
    mean,
    variance,
    sd: Math.sqrt(Math.max(0, variance)),
  };
}

export function presetWeights(id, n = 16) {
  const w = [];
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 0.5 : i / (n - 1);
    if (id === "flat") w.push(1);
    else if (id === "skew") w.push(Math.exp(-3.2 * x));
    else if (id === "bimodal") {
      const g = (m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
      w.push(0.9 * g(0.22, 0.085) + 1 * g(0.74, 0.09));
    } else if (id === "ends") {
      w.push(0.18 + (x < 0.5 ? 0.5 - x : x - 0.5) * 2.2);
    } else w.push(1);
  }
  return w;
}

export function sampleDiscrete(values, probs, rand = Math.random) {
  let u = rand();
  if (u >= 1) u = 0.999999;
  let c = 0;
  for (let i = 0; i < values.length; i++) {
    c += probs[i];
    if (u <= c) return values[i];
  }
  return values[values.length - 1];
}

export function sampleMean(values, probs, n, rand = Math.random) {
  const draws = new Array(n);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    draws[i] = sampleDiscrete(values, probs, rand);
    sum += draws[i];
  }
  return { draws, mean: sum / n };
}

export function normalPdf(x, mean, sd) {
  if (!(sd > 1e-12)) return 0;
  const z = (x - mean) / sd;
  return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
}

export function meanOf(xs) {
  if (!xs.length) return null;
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}

export function sdOf(xs) {
  if (xs.length < 2) return null;
  const m = meanOf(xs);
  const v = xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1);
  return Math.sqrt(v);
}
