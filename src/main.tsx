/**
 * main.tsx — Application Entry Point
 *
 * Mounts the React app to the DOM.
 * Imports global styles (Tailwind CSS + custom styles).
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
