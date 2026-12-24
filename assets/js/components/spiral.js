import { integrate } from "../tools/solver.js";

export function spiralPlot(step) {
  const { points } = integrate((_, [x, y]) => [y, -x], {
    method: "euler",
    maxStep: step,
    state: [2, 0],
    end: 10,
  });
  const radius = Math.hypot(...points.at(-1).state);
  const line = points.map(
    ({ state: [x, y] }) => `${(x * 40).toFixed(2)},${(-y * 40).toFixed(2)}`,
  );
  return `<svg viewBox="-145 -145 290 290" aria-hidden="true" fill="none">
    <path d="M-140 0H140 M0 -140V140" stroke="var(--line)"/>
    <circle r="80" stroke="var(--muted)" stroke-dasharray="4 4"/>
    <polyline points="${line.join(" ")}" stroke="currentColor" stroke-width="1.6"/>
    <rect x="-3" y="-3" width="6" height="6" transform="translate(${line.at(-1)})" fill="currentColor"/>
    </svg>
    <span>Radius after 10 s &nbsp; ${radius.toFixed(2)}</span>`;
}
