import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { ArticlePage } from "./ArticlePage";
import { resolveRoute } from "./routes";
import { initTheme } from "./theme";
import "./styles/tokens.css";

const CanvasApp = lazy(() => import("./canvas/CanvasApp").then((m) => ({ default: m.CanvasApp })));

initTheme();

const route = resolveRoute(window.location.pathname);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {route.page === "canvas" ? (
      <Suspense fallback={null}>
        <CanvasApp />
      </Suspense>
    ) : route.page === "article" ? (
      <ArticlePage id={route.id} />
    ) : (
      <App />
    )}
  </StrictMode>,
);
