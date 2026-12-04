import assert from "node:assert/strict";
import test from "node:test";
import { fitBands } from "../assets/js/draw.js";
import {
  bayesCounts,
  distribution,
  eigen2,
  eigenResidual,
  fourierValue,
  mapLogWindow,
  normalPdf,
  presetCoefficients,
  riemann,
  sampleDiscrete,
  sampleMean,
  TRAILS,
} from "../assets/js/math.js";

test("classic natural frequencies land near one in six", () => {
  const counts = bayesCounts({ prevalence: 0.01, sensitivity: 1, falsePositive: 0.05, population: 100 });
  assert.equal(counts.sick, 1);
  assert.equal(counts.tp, 1);
  assert.equal(counts.fp, 5);
  assert.ok(Math.abs(counts.posterior - 1 / 6) < 1e-12);
});

test("zero false alarms make a flag certain", () => {
  const counts = bayesCounts({ prevalence: 0.12, sensitivity: 0.9, falsePositive: 0, population: 100 });
  assert.equal(counts.fp, 0);
  assert.equal(counts.posterior, 1);
});

test("square partial sum shows the Gibbs overshoot", () => {
  const coeffs = presetCoefficients("square");
  let peak = 0;
  let atQuarter = 0;
  for (let i = 1; i < 400; i++) {
    const y = fourierValue(coeffs, (i / 400) * Math.PI, 12);
    peak = Math.max(peak, y);
    if (i === 100) atQuarter = y;
  }
  assert.ok(atQuarter > 0.9 && atQuarter < 1.15);
  assert.ok(peak > 1.05);
});

test("sawtooth at a quarter cycle is near one half", () => {
  const y = fourierValue(presetCoefficients("saw"), Math.PI / 2, 12);
  assert.ok(Math.abs(y - 0.5) < 0.08);
});

test("triangle at a quarter cycle is near one", () => {
  const y = fourierValue(presetCoefficients("triangle"), Math.PI / 2, 12);
  assert.ok(Math.abs(y - 1) < 0.05);
});

test("stretch, shear, and rotation eigenpairs", () => {
  const stretch = eigen2(2, 0, 0, 0.5);
  assert.equal(stretch.real.length, 2);
  for (const pair of stretch.real) {
    assert.ok(eigenResidual(2, 0, 0, 0.5, pair.lambda, pair.v) < 1e-8);
  }
  const lambdas = stretch.real.map((pair) => pair.lambda).sort((a, b) => a - b);
  assert.ok(Math.abs(lambdas[0] - 0.5) < 1e-8);
  assert.ok(Math.abs(lambdas[1] - 2) < 1e-8);

  const shear = eigen2(1, 0.85, 0, 1);
  assert.equal(shear.real.length, 1);
  assert.ok(Math.abs(shear.real[0].lambda - 1) < 1e-8);
  assert.ok(Math.abs(shear.real[0].v[1]) < 1e-8);

  const turn = eigen2(0, -1, 1, 0);
  assert.equal(turn.real.length, 0);

  const tilt = eigen2(1.6, 0.7, 0.7, 1.1);
  assert.equal(tilt.real.length, 2);
  for (const pair of tilt.real) {
    assert.ok(eigenResidual(1.6, 0.7, 0.7, 1.1, pair.lambda, pair.v) < 1e-6);
  }
});

test("midpoint rule integrates cosine on a quarter period", () => {
  const { sum } = riemann(Math.cos, 0, Math.PI / 2, 40);
  assert.ok(Math.abs(sum - 1) < 0.01);
});

test("roller-coaster fundamental theorem numbers", () => {
  const trail = TRAILS.roller;
  const [left, right] = trail.domain;
  const exact = trail.f(right) - trail.f(left);
  const { sum } = riemann(trail.fp, left, right, 48);
  assert.ok(exact < 0);
  assert.ok(Math.abs(sum - exact) < 0.05);
});

test("log window shrinks as the slider moves right", () => {
  const wide = mapLogWindow(0, 0.02, 2);
  const tight = mapLogWindow(1, 0.02, 2);
  assert.equal(wide, 2);
  assert.ok(Math.abs(tight - 0.02) < 1e-12);
});

test("discrete sampling and the flat mean", () => {
  const model = distribution(new Array(16).fill(1));
  assert.ok(Math.abs(model.mean - 7.5) < 1e-12);
  assert.equal(sampleDiscrete(model.values, model.probs, () => 0), 0);
  assert.equal(sampleDiscrete(model.values, model.probs, () => 0.999999), 15);
  const sample = sampleMean(model.values, model.probs, 4, () => 0);
  assert.equal(sample.mean, 0);
});

test("normal density peaks at the mean", () => {
  const peak = normalPdf(0, 0, 1);
  const side = normalPdf(1, 0, 1);
  assert.ok(peak > side);
  assert.ok(Math.abs(peak - 1 / Math.sqrt(2 * Math.PI)) < 1e-12);
});

test("phone canvas bands stay inside the frame", () => {
  const bands = fitBands(200, [
    { key: "pop", weight: 5 },
    { key: "samp", weight: 2.4 },
    { key: "hist", weight: 3.4 },
  ]);
  const order = ["pop", "samp", "hist"];
  let cursor = 0;
  for (const key of order) {
    const band = bands[key];
    assert.ok(band.label >= cursor - 0.01, `${key} label overlaps the band above`);
    assert.ok(band.top >= band.label, `${key} plot starts above its caption`);
    assert.ok(band.bottom <= 200, `${key} runs past the frame (${band.bottom})`);
    assert.ok(band.height >= 24, `${key} plot is too short to read`);
    cursor = band.bottom;
  }
});
