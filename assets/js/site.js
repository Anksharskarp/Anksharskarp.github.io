import { initNavigation } from "./components/navigation.js";
import { initTerminal } from "./components/terminal.js";
initNavigation();
initTerminal();
import("./flow-example.js").catch(() => {
  // The initial measurement is already in the HTML.
});
// The model is optional and cannot interrupt navigation or access to content.
import("./components/logic-board.js")
  .then(({ initLogicBoard }) => initLogicBoard())
  .catch(() => {
    /* The labeled diagram remains available. */
  });

const experiments = document.querySelector(".experiment-switch");
const buttons = [...experiments.querySelectorAll("button")];
function showExperiment(active) {
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button === active));
    document.getElementById(button.getAttribute("aria-controls")).hidden =
      button !== active;
  }
}
for (const button of buttons)
  button.addEventListener("click", () => showExperiment(button));
showExperiment(buttons[0]);
experiments.hidden = false;
import("./pendulum-example.js").catch(() => {
  // The build includes the trace and period without playback.
});
