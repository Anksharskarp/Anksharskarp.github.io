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
