// Time in seconds, flow in litres per minute. The probe stopped reporting at 5 s.
export const readings = [
  [0, 0],
  [2, 6],
  [5, 6],
  [15, 3],
  [19, 3],
];

export function measureFlow(maxGap) {
  let litres = 0;
  let seconds = 0;
  const intervals = readings.slice(1).map(([end, b], i) => {
    const [start, a] = readings[i];
    const duration = end - start;
    const covered = duration <= maxGap;
    if (covered) {
      litres += (duration * (a + b)) / 120;
      seconds += duration;
    }
    return { start, end, a, b, covered };
  });
  return { litres, seconds, intervals };
}
