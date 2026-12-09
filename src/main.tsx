import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { initTheme } from "./theme";
import "./styles/tokens.css";

const CanvasApp = lazy(() => import("./canvas/CanvasApp").then((m) => ({ default: m.CanvasApp })));

initTheme();

const isCanvas = window.location.pathname.replace(/\/+$/, "") === "/canvas";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isCanvas ? (
      <Suspense fallback={null}>
        <CanvasApp />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
