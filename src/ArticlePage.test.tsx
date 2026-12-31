import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ArticlePage } from "./ArticlePage";
import { App } from "./App";
import { sampleArticles } from "./canvas/samples/sampleArticles";

describe("sample articles", () => {
  it("link every home card to its own article page", () => {
    for (const article of sampleArticles) expect(article.href).toBe(`/n/${article.id}`);
  });

  it("use unique ids", () => {
    expect(new Set(sampleArticles.map((a) => a.id)).size).toBe(sampleArticles.length);
  });
});

describe("home page", () => {
  it("links each card title to the article page", () => {
    const markup = renderToStaticMarkup(<App now="2026-12-09T12:00:00+09:00" />);
    for (const article of sampleArticles) expect(markup).toContain(`<a href="/n/${article.id}">`);
  });

  it("ends with the cards and events, without a note pointing to the canvas and admin demo, leaving the admin demo to the header menu and the canvas to the README", () => {
    const markup = renderToStaticMarkup(<App now="2026-12-09T12:00:00+09:00" />);
    expect(markup).not.toContain("app__note");
    expect(markup).not.toContain('href="/canvas"');
    expect(markup).toContain('<a class="bu-navmenu__link" href="/settings">管理画面</a>');
  });
});

describe("article page", () => {
  const first = sampleArticles[0];
  const markup = renderToStaticMarkup(<ArticlePage id={first.id} />);

  it("shows the article's title as the only h1", () => {
    expect(markup.match(/<h1[^>]*>/g)).toHaveLength(1);
    expect(markup).toContain(`>${first.title}</h1>`);
  });

  it("uses the card's thumbnail as the cover and its excerpt as the lead", () => {
    expect(markup).toContain(`<img src="${first.thumbnail}" alt=""`);
    expect(markup).toContain(`<p class="bu-article-header__lead">${first.excerpt}</p>`);
  });

  it("links the breadcrumb back to the home page and marks the article as current", () => {
    expect(markup).toContain('<a href="/">ホーム</a>');
    expect(markup).toContain(`<span aria-current="page">${first.title}</span>`);
  });

  it("gives every table of contents entry a heading with the same id in the body", () => {
    const targets = [...markup.matchAll(/class="bu-toc__item[^"]*"><a href="#([^"]+)"/g)].map((m) => m[1]);
    expect(targets.length).toBeGreaterThan(0);
    for (const id of targets) expect(markup, id).toMatch(new RegExp(`<h[23] id="${id}"`));
  });

  it("keeps the like count of the card", () => {
    expect(markup).toContain(`aria-label="いいね ${first.likes}件"`);
  });

  it("links to this article's edit page in the blog admin demo", () => {
    expect(markup).toContain(`<a class="app__edit" href="/settings/articles/${first.id}">管理画面で編集する</a>`);
  });

  it("shows a not-found message with a way home for an unknown id", () => {
    const missing = renderToStaticMarkup(<ArticlePage id="missing" />);
    expect(missing).toContain("記事が見つかりません");
    expect(missing).toContain('href="/"');
    expect(missing).not.toContain("bu-article-header");
    expect(missing).not.toContain("app__edit");
  });
});
