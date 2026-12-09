import { describe, expect, it } from "vitest";
import { adminPath, articlePath, eventPath, resolveRoute, withBase } from "./routes";

describe("routes", () => {
  it("opens the component canvas at /canvas, with or without a trailing slash", () => {
    expect(resolveRoute("/canvas")).toEqual({ page: "canvas" });
    expect(resolveRoute("/canvas/")).toEqual({ page: "canvas" });
  });

  it("opens an article at /n/<id>", () => {
    expect(resolveRoute("/n/a1")).toEqual({ page: "article", id: "a1" });
    expect(resolveRoute("/n/a1/")).toEqual({ page: "article", id: "a1" });
  });

  it("decodes the article id", () => {
    expect(resolveRoute("/n/%E8%A8%98%E4%BA%8B")).toEqual({ page: "article", id: "記事" });
  });

  it("keeps a malformed id as written instead of failing", () => {
    expect(resolveRoute("/n/%E8")).toEqual({ page: "article", id: "%E8" });
  });

  it("opens the event list at /events and an event at /events/<id>", () => {
    expect(resolveRoute("/events")).toEqual({ page: "events" });
    expect(resolveRoute("/events/")).toEqual({ page: "events" });
    expect(resolveRoute("/events/ev-star")).toEqual({ page: "event", id: "ev-star" });
    expect(resolveRoute("/events/%E8")).toEqual({ page: "event", id: "%E8" });
  });

  it("opens the blog admin demo at /settings and its sub pages", () => {
    expect(resolveRoute("/settings")).toEqual({ page: "admin", view: "articles" });
    expect(resolveRoute("/settings/articles/a1/")).toEqual({ page: "admin", view: "article", id: "a1" });
    expect(resolveRoute("/settings/review")).toEqual({ page: "admin", view: "review" });
    expect(resolveRoute("/settings/review/rv-a1")).toEqual({ page: "admin", view: "reviewItem", id: "rv-a1" });
    expect(resolveRoute("/settings/history")).toEqual({ page: "admin", view: "history" });
  });

  it("shows the admin not-found view for an unknown admin path, keeping the admin menu", () => {
    for (const path of ["/settings/nope", "/settings/articles", "/settings/places", "/settings/articles/a/b"]) {
      expect(resolveRoute(path), path).toEqual({ page: "admin", view: "missing" });
    }
  });

  it("shows the home page for every other path", () => {
    for (const path of ["/", "", "/n", "/n/", "/n/a1/extra", "/canvasx", "/about", "/events/a/b", "/eventsx", "/settingsx"]) {
      expect(resolveRoute(path), path).toEqual({ page: "home" });
    }
  });

  it("builds the article path that resolveRoute reads back", () => {
    expect(articlePath("a 1")).toBe("/n/a%201");
    expect(resolveRoute(articlePath("記事/1"))).toEqual({ page: "article", id: "記事/1" });
  });
});

describe("routes under a base path, as served from GitHub Pages at /<repo>/", () => {
  const base = "/blog-ui-template/";

  it("reads routes below the base path", () => {
    expect(resolveRoute("/blog-ui-template/", base)).toEqual({ page: "home" });
    expect(resolveRoute("/blog-ui-template", base)).toEqual({ page: "home" });
    expect(resolveRoute("/blog-ui-template/canvas", base)).toEqual({ page: "canvas" });
    expect(resolveRoute("/blog-ui-template/n/a1/", base)).toEqual({ page: "article", id: "a1" });
  });

  it("matches the base path regardless of case, as GitHub Pages serves the repository path in any case", () => {
    expect(resolveRoute("/Blog-UI-Template/n/a1", base)).toEqual({ page: "article", id: "a1" });
    expect(resolveRoute("/blog-ui-template/canvas", "/Blog-UI-Template/")).toEqual({ page: "canvas" });
  });

  it("shows the home page for a path outside the base path instead of reading it as a route", () => {
    expect(resolveRoute("/canvas", base)).toEqual({ page: "home" });
    expect(resolveRoute("/blog-ui-templatex/canvas", base)).toEqual({ page: "home" });
  });

  it("puts the base path in front of root-relative paths", () => {
    expect(withBase("/", base)).toBe("/blog-ui-template/");
    expect(withBase("/canvas", base)).toBe("/blog-ui-template/canvas");
    expect(withBase("/samples/cover-1.svg", base)).toBe("/blog-ui-template/samples/cover-1.svg");
  });

  it("leaves fragments, external URLs, protocol-relative URLs, and relative paths as written", () => {
    for (const href of ["#", "#top", "https://example.com/", "//example.com/", "mailto:a@example.com", "", "samples/a.svg"]) {
      expect(withBase(href, base), href).toBe(href);
    }
  });

  it("reads the admin pages below the base path", () => {
    expect(resolveRoute("/blog-ui-template/settings", base)).toEqual({ page: "admin", view: "articles" });
    expect(adminPath("/articles/a1", base)).toBe("/blog-ui-template/settings/articles/a1");
    expect(adminPath("", base)).toBe("/blog-ui-template/settings");
  });

  it("reads the event list and event pages below the base path", () => {
    expect(resolveRoute("/blog-ui-template/events", base)).toEqual({ page: "events" });
    expect(resolveRoute("/blog-ui-template/events/ev-star/", base)).toEqual({ page: "event", id: "ev-star" });
  });

  it("builds the event path with the base path so resolveRoute reads it back", () => {
    expect(eventPath("ev-star", base)).toBe("/blog-ui-template/events/ev-star");
    expect(resolveRoute(eventPath("催し/1", base), base)).toEqual({ page: "event", id: "催し/1" });
    expect(eventPath("ev-star")).toBe("/events/ev-star");
  });

  it("builds the article path with the base path so resolveRoute reads it back", () => {
    expect(articlePath("a1", base)).toBe("/blog-ui-template/n/a1");
    expect(resolveRoute(articlePath("記事/1", base), base)).toEqual({ page: "article", id: "記事/1" });
  });

  it("uses Vite's BASE_URL by default, which is / in development and tests", () => {
    expect(import.meta.env.BASE_URL).toBe("/");
    expect(withBase("/canvas")).toBe("/canvas");
    expect(articlePath("a1")).toBe("/n/a1");
  });
});
