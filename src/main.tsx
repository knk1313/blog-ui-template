import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { AdminPage } from "./AdminPage";
import { App } from "./App";
import { ArticlePage } from "./ArticlePage";
import { EventPage } from "./EventPage";
import { EventsPage } from "./EventsPage";
import { resolveRoute } from "./routes";
import { initTheme } from "./theme";
import "./styles/tokens.css";

const CanvasApp = lazy(() => import("./canvas/CanvasApp").then((m) => ({ default: m.CanvasApp })));

initTheme();

const route = resolveRoute(window.location.pathname);
const now = new Date().toISOString();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {route.page === "canvas" ? (
      <Suspense fallback={null}>
        <CanvasApp />
      </Suspense>
    ) : route.page === "article" ? (
      <ArticlePage id={route.id} />
    ) : route.page === "events" ? (
      <EventsPage search={window.location.search} now={now} />
    ) : route.page === "admin" ? (
      <AdminPage route={route} search={window.location.search} />
    ) : route.page === "event" ? (
      <EventPage id={route.id} now={now} />
    ) : (
      <App now={now} />
    )}
  </StrictMode>,
);
