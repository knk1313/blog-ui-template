import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AdminPage } from "./AdminPage";
import { ArticlePage } from "./ArticlePage";
import { EventPage } from "./EventPage";
import { EventsPage } from "./EventsPage";
import { pageTitle } from "./pageTitle";
import { resolveRoute, type Route } from "./routes";

const NOW = "2026-12-09T12:00:00+09:00";
const SITE = "見本のブログ";
const titleAt = (path: string) => pageTitle(resolveRoute(path), SITE);

function h1At(path: string): string {
  const route: Route = resolveRoute(path);
  const page =
    route.page === "article" ? (
      <ArticlePage id={route.id} />
    ) : route.page === "event" ? (
      <EventPage id={route.id} now={NOW} />
    ) : route.page === "admin" ? (
      <AdminPage route={route} search="" />
    ) : (
      <EventsPage search="" now={NOW} />
    );
  return renderToStaticMarkup(page).match(/<h1[^>]*>([^<]+)<\/h1>/)![1];
}

describe("pageTitle", () => {
  it("puts the page's own name before the site name, so tabs and the browser history can be told apart when the end is cut off", () => {
    expect(titleAt("/events")).toBe("イベントを探す | 見本のブログ");
    expect(titleAt("/canvas")).toBe("部品の一覧 | 見本のブログ");
  });

  it("uses only the site name on the home page", () => {
    expect(titleAt("/")).toBe("見本のブログ");
  });

  it("starts with the h1 of the page, including the not-found messages", () => {
    for (const path of [
      "/events",
      "/events/ev-star",
      "/events/nope",
      "/n/a1",
      "/n/nope",
      "/settings",
      "/settings/articles/a2",
      "/settings/articles/nope",
      "/settings/review",
      "/settings/review/rv-a2",
      "/settings/review/nope",
      "/settings/history",
      "/settings/nope",
    ]) {
      expect(titleAt(path).startsWith(h1At(path)), path).toBe(true);
    }
  });

  it("gives an article, its edit page and each of its pending reviews different titles, because they share the same h1", () => {
    const titles = ["/n/a2", "/settings/articles/a2", "/settings/review/rv-a2", "/settings/review/rv-a2-link"].map(titleAt);
    expect(new Set(titles).size).toBe(titles.length);
  });
});
