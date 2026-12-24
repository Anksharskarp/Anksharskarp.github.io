import { measureFlow, readings } from "./flow.js";

const x = (seconds) => 24 + seconds * 20;
const y = (rate) => 126 - rate * 17;

export function flowPlot(gap) {
  const { seconds, litres, intervals } = measureFlow(gap);
  const segments = intervals.map(({ start, end, a, b, covered }) => {
    if (!covered) return "";
    const top = `M${x(start)} ${y(a)} L${x(end)} ${y(b)}`;
    return `<path d="${top} V126 H${x(start)} Z" fill="url(#hatch)"/>
      <path d="${top}" stroke="currentColor" stroke-width="2" fill="none"/>`;
  });
  const samples = readings.map(
    ([time, rate]) =>
      `<rect x="${x(time) - 4}" y="${y(rate) - 4}" width="8" height="8" fill="currentColor"/>
    <text x="${x(time)}" y="150" text-anchor="middle">${time}s</text>`,
  );
  return `<svg viewBox="0 0 428 160" aria-hidden="true">
    <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 6L6 0" stroke="var(--edge)"/></pattern></defs>
    <path d="M24 24H404 M24 75H404 M24 126H404" stroke="var(--edge)" stroke-dasharray="2 4"/>
    <text y="28">6</text><text y="79">3</text><text y="130">0</text>
    ${segments.join("")}${samples.join("")}
    </svg>
    <span>${litres.toFixed(3)} L over ${seconds} s</span>`;
}

export function initFlowPlot() {
  const input = document.querySelector("#gap");
  const result = document.querySelector("#volume");
  if (!input || !result) return;
  function update() {
    result.innerHTML = flowPlot(Number(input.value));
    document.querySelector("#gap-value").textContent = input.value + " s";
  }
  input.addEventListener("input", update);
  window.addEventListener("pageshow", update);
  input.closest("label").hidden = false;
}
