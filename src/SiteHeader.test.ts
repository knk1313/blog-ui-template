import { describe, expect, it } from "vitest";
import css from "./App.css?raw";

const rule = (selector: string, from = 0) => {
  const start = css.indexOf(`${selector} {`, from);
  return start < 0 ? "" : css.slice(start, css.indexOf("}", start));
};

describe("site header on narrow screens", () => {
  it("never breaks the logo or the navigation link inside a word", () => {
    expect(rule(".app__logo")).toContain("white-space: nowrap");
    expect(rule(".app__nav")).toContain("white-space: nowrap");
  });

  it("lets the header wrap instead of pushing the post button off the screen", () => {
    expect(rule(".app__header")).toContain("flex-wrap: wrap");
  });

  it("moves the search field to a full-width second row at 640px and below, keeping the post button on the first row", () => {
    const media = css.indexOf("@media (max-width: 640px)");
    expect(media).toBeGreaterThan(-1);
    const search = rule(".app__header .bu-search", media);
    expect(search).toContain("order: 3");
    expect(search).toContain("flex-basis: 100%");
    expect(search).toContain("max-width: none");
    expect(rule(".app__header .bu-btn", media)).toContain("margin-left: auto");
  });
});
