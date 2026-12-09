import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import css from "./App.css?raw";
import { adminPath, withBase } from "./routes";
import { SiteHeader } from "./SiteHeader";

const rule = (selector: string, from = 0) => {
  const start = css.indexOf(`${selector} {`, from);
  return start < 0 ? "" : css.slice(start, css.indexOf("}", start));
};

describe("site header", () => {
  it("puts the events and admin links in a NavMenu named サイトのメニュー that switches at the default 640px", () => {
    const markup = renderToStaticMarkup(<SiteHeader />);
    expect(markup).toContain('<nav class="bu-navmenu bu-navmenu--auto bu-navmenu--bp-640" aria-label="サイトのメニュー">');
    expect(markup).toContain(`href="${withBase("/events")}">イベント</a>`);
    expect(markup).toContain(`href="${adminPath("")}">管理画面</a>`);
  });

  it("passes the current page through to the menu", () => {
    const markup = renderToStaticMarkup(<SiteHeader current={withBase("/events")} />);
    expect(markup).toContain(`href="${withBase("/events")}" aria-current="page"`);
  });
});

describe("site header on narrow screens", () => {
  it("never breaks the logo inside a word", () => {
    expect(rule(".app__logo")).toContain("white-space: nowrap");
  });

  it("lets the header wrap instead of pushing the post button off the screen", () => {
    expect(rule(".app__header")).toContain("flex-wrap: wrap");
  });

  it("at 640px and below keeps the logo, the post button and the menu button on the first row, with the menu button last at the right edge, and moves the search field to a full-width second row", () => {
    const media = css.indexOf("@media (max-width: 640px)");
    expect(media).toBeGreaterThan(-1);
    const search = rule(".app__header .bu-search", media);
    expect(search).toContain("order: 3");
    expect(search).toContain("flex-basis: 100%");
    expect(search).toContain("max-width: none");
    expect(rule(".app__header .bu-btn", media)).toContain("margin-left: auto");
    expect(rule(".app__header .bu-navmenu", media)).toContain("order: 2");
  });
});
