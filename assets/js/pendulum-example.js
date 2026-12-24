const panel = document.querySelector(".pendulum");
const find = (selector) => panel.querySelector(selector);
const samples = panel.dataset.samples.split(",").map(Number);
const slider = find("input");
const button = find("button");
const dt = Number(slider.step);

// Integrate the model's angular velocity with the arm starting at center.
const angles = [0];
for (let i = 1; i < samples.length; i++)
  angles.push(angles[i - 1] + ((samples[i - 1] + samples[i]) * dt) / 2);

function draw() {
  const time = Number(slider.value);
  const index = Math.round(time / dt);
  const rate = samples[index];
  find("[data-arm]").setAttribute(
    "transform",
    `rotate(${(-angles[index] * 180) / Math.PI})`,
  );
  find("[data-rate]").textContent = (rate >= 0 ? "+" : "") + rate.toFixed(2);
  find("[data-cursor]").setAttribute("transform", `translate(${time * 40} 0)`);
  find("[data-marker]").setAttribute("cx", 10 + time * 40);
  find("[data-marker]").setAttribute("cy", 64 - rate * 24);
  find("[data-time]").textContent = time.toFixed(2) + " s";
  slider.setAttribute(
    "aria-valuetext",
    `${time.toFixed(2)} seconds, ${rate.toFixed(2)} radians per second`,
  );
}
let frame;
function pause() {
  cancelAnimationFrame(frame);
  frame = null;
  button.textContent = slider.value === slider.max ? "Replay" : "Play";
}
button.addEventListener("click", () => {
  if (frame != null) return pause();
  if (slider.value === slider.max) slider.value = 0;
  const start = performance.now() - Number(slider.value) * 1000;
  button.textContent = "Pause";
  function tick(now) {
    slider.value = (now - start) / 1000;
    draw();
    if (slider.value === slider.max) pause();
    else frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
});
slider.addEventListener("input", () => {
  pause();
  draw();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
if ("IntersectionObserver" in window)
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) pause();
  }).observe(panel);
window.addEventListener("pageshow", () => {
  pause();
  draw();
});
draw();
find(".replay-controls").hidden = false;
