import { StrictMode } from "react";

import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import "./arcade.css";
import "./game-screens.css";
import "./design-system.css";
import "./visual-fixes.css";
import "./game-polish.css";
import "./blockbet.css";
import "./blockbet-arcade-theme.css";
import "./seat-arcade/arcade.css";

// Preserve links shared before the arcade moved to hash routes.
const oldPath = location.pathname.replace(/^\/classic(?=\/|$)/, "") || "/";
if (location.pathname !== "/") {
  const route = oldPath === "/gamble" ? "/" : oldPath;
  history.replaceState(null, "", "/#" + route + location.search + location.hash);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
