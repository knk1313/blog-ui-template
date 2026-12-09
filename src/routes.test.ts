import { describe, expect, it } from "vitest";
import { articlePath, resolveRoute } from "./routes";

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

  it("shows the home page for every other path", () => {
    for (const path of ["/", "", "/n", "/n/", "/n/a1/extra", "/canvasx", "/about", "/events/a/b", "/eventsx"]) {
      expect(resolveRoute(path), path).toEqual({ page: "home" });
    }
  });

  it("builds the article path that resolveRoute reads back", () => {
    expect(articlePath("a 1")).toBe("/n/a%201");
    expect(resolveRoute(articlePath("記事/1"))).toEqual({ page: "article", id: "記事/1" });
  });
});
