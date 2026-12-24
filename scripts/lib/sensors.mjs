import {
  createPendulumRun,
  measurePeriod,
  traceEnvelope,
} from "@anksharskarp/sensor-atlas-core";
import { template } from "./templates.mjs";

// Compute the fixtures at build time. Neither example needs a sensor or a CDN.
export function pendulumExample(root) {
  const { rotation } = createPendulumRun().samples;
  const { crossings, cycles, periodSeconds } = measurePeriod(rotation, {
    segment: 0,
  });
  const x = (t) => (10 + t * 40).toFixed(2);
  const y = (v) => (64 - v * 24).toFixed(2);
  const points = rotation.map(({ t, value }) => x(t) + "," + y(value));
  const ticks = crossings.map(
    (t) =>
      `<rect x="${x(t)}" y="64" width="7" height="7" transform="translate(-3.5 -3.5)"/>`,
  );
  return template(root, "partials/pendulum", {
    points: points.join(" "),
    ticks: ticks.join(""),
    cycles,
    period: periodSeconds.toFixed(2),
    samples: rotation.map(({ value }) => +value.toFixed(4)).join(","),
  });
}

export function pulseExample(root) {
  const line = (points) =>
    points.map((p) => `${p.t * 400},${52 - p.value * 5}`).join(" ");
  const strides = [],
    envelopes = [];
  for (let tap = 40; tap < 50; tap++) {
    const samples = Array.from({ length: 100 }, (_, i) => ({
      t: i / 100,
      value: i === tap ? 8 : 0,
      segment: 0,
    }));
    const stride = samples.filter((_, i) => i % 10 === 0);
    const envelope = traceEnvelope(samples, 0, 0, 1, 10);
    const plot = (points) =>
      `<polyline points="${line(points)}" data-tap="${tap}" data-peak="${Math.max(...points.map((p) => p.value))}" display="${tap === 43 ? "inline" : "none"}"/>`;
    strides.push(plot(stride));
    envelopes.push(plot(envelope));
  }
  return template(root, "partials/pulse", {
    strides: strides.join(""),
    envelopes: envelopes.join(""),
  });
}
