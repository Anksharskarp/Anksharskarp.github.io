const panel = document.querySelector(".pulse");
const input = panel.querySelector("input");
const traces = [...panel.querySelectorAll("[data-tap]")];
function select() {
  for (const trace of traces) {
    const selected = trace.dataset.tap === input.value;
    trace.setAttribute("display", selected ? "inline" : "none");
    if (selected && trace.closest("svg") === panel.querySelector("svg")) {
      const peak = trace.dataset.peak;
      panel.querySelector("[data-peak-value]").textContent = peak;
      panel.querySelector("[data-index]").textContent = input.value;
      input.setAttribute(
        "aria-valuetext",
        `Sample ${input.value}. Every tenth sample peaks at ${peak}. Envelope peaks at 8.`,
      );
    }
  }
}
input.addEventListener("input", select);
window.addEventListener("pageshow", select);
select();
input.closest("label").hidden = false;
