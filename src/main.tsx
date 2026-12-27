import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { AdminPage } from "./AdminPage";
import { App } from "./App";
import { ArticlePage } from "./ArticlePage";
import { EventPage } from "./EventPage";
import { EventsPage } from "./EventsPage";
import { pageTitle } from "./pageTitle";
import { resolveRoute } from "./routes";
import "@fontsource/noto-sans-jp/400.css";
import "@fontsource/noto-sans-jp/700.css";
import "./styles/tokens.css";

const CanvasApp = lazy(() => import("./canvas/CanvasApp").then((m) => ({ default: m.CanvasApp })));

const route = resolveRoute(window.location.pathname);
const now = new Date().toISOString();
document.title = pageTitle(route, document.title);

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
