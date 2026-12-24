import { spiralPlot } from "./components/spiral.js";

const step = document.querySelector("#step-size");
const result = document.querySelector("#radius");
function update() {
  result.innerHTML = spiralPlot(Number(step.value));
  document.querySelector("#step-value").textContent =
    Number(step.value).toFixed(2) + " s";
}
step.addEventListener("input", update);
step.closest("label").hidden = false;
window.addEventListener("pageshow", update);
