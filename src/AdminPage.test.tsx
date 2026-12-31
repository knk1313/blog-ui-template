import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AdminPage } from "./AdminPage";
import source from "./AdminPage.tsx?raw";
import {
  articleAdmin,
  articleRevisions,
  findAdminArticle,
  readArticleForm,
  reviewEntries,
  sortedArticles,
  sortedReviewEntries,
} from "./canvas/samples/sampleAdmin";
import { sampleArticles } from "./canvas/samples/sampleArticles";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const page = (route: React.ComponentProps<typeof AdminPage>["route"], search = "") => html(<AdminPage route={route} search={search} />);
const a1 = findAdminArticle("a1")!;

describe("blog admin demo data", () => {
  it("manages the same articles as the home page", () => {
    expect(Object.keys(articleAdmin).sort()).toEqual(sampleArticles.map((a) => a.id).sort());
    expect(Object.keys(articleRevisions).sort()).toEqual(sampleArticles.map((a) => a.id).sort());
  });

  it("points every review at an article on the home page", () => {
    const ids = new Set(sampleArticles.map((a) => a.id));
    for (const entry of reviewEntries) expect(ids.has(entry.articleId), entry.id).toBe(true);
  });

  it("names every person in the history after a writer on the home page", () => {
    const writers = new Set(sampleArticles.map((a) => a.author.name));
    for (const revisions of Object.values(articleRevisions)) {
      for (const r of revisions.filter((r) => r.actorName)) expect(writers.has(r.actorName!), r.id).toBe(true);
    }
  });

  it("lists articles newest first by default, and sorts by likes on request", () => {
    expect(sortedArticles(new URLSearchParams()).rows.map((a) => a.id)).toEqual(["a1", "a2", "a3"]);
    expect(sortedArticles(new URLSearchParams("sort=likes&dir=asc")).rows.map((a) => a.likes)).toEqual([42, 64, 128]);
  });

  it("ignores an unknown sort key or direction instead of failing", () => {
    expect(sortedReviewEntries(new URLSearchParams("sort=evil&dir=up")).sort).toEqual({ key: "importedAt", direction: "desc" });
  });

  it("keeps the stored values until the form is submitted", () => {
    const form = readArticleForm(a1.article, a1.admin, new URLSearchParams());
    expect(form.submitted).toBe(false);
    expect(form.values.title).toBe(a1.article.title);
    expect(form.values.author).toBe("kotori");
    expect(form.errors).toEqual({});
  });

  it("reports an empty title, a price that is not a whole number, and a URL that is not http, keeping what was typed", () => {
    const form = readArticleForm(a1.article, a1.admin, new URLSearchParams("saved=1&title=++&price=三百&canonicalUrl=javascript:alert(1)"));
    expect(form.errors.title).toBe("タイトルを入力してください");
    expect(form.errors.price).toContain("半角の数字");
    expect(form.errors.canonicalUrl).toContain("https://");
    expect(form.values.price).toBe("三百");
  });

  it("treats a setting the form did not send, or sent with a strange value, as undecided", () => {
    const form = readArticleForm(a1.article, a1.admin, new URLSearchParams("saved=1&title=a&comments=maybe"));
    expect(form.settings).toEqual({ comments: null, recommend: null });
  });
});

describe("blog admin demo pages", () => {
  it("marks the current page in the admin menu", () => {
    expect(page({ page: "admin", view: "articles" })).toMatch(/href="\/settings" aria-current="page"/);
    expect(page({ page: "admin", view: "reviewItem", id: "rv-a1" })).toMatch(/href="\/settings\/review" aria-current="page"/);
    expect(page({ page: "admin", view: "missing" })).toContain('aria-label="管理メニュー"');
  });

  it("gives every view exactly one h1", () => {
    for (const route of [
      { page: "admin", view: "articles" },
      { page: "admin", view: "review" },
      { page: "admin", view: "history" },
      { page: "admin", view: "missing" },
      { page: "admin", view: "article", id: "a1" },
      { page: "admin", view: "reviewItem", id: "rv-a1" },
    ] as const) {
      expect(page(route).match(/<h1[^>]*>/g), JSON.stringify(route)).toHaveLength(1);
    }
  });

  it("counts the articles and the review queue in the menu", () => {
    const markup = page({ page: "admin", view: "articles" });
    expect(markup).toContain(`<span aria-hidden="true">${sampleArticles.length}</span>`);
    expect(markup).toContain(`<span aria-hidden="true">${reviewEntries.length}</span>`);
  });

  it("counts only the review queue as 要対応 beside the closed menu button, not the number of articles", () => {
    expect(page({ page: "admin", view: "articles" })).toContain(`aria-label="メニューを開く（要対応 ${reviewEntries.length}件）"`);
  });

  it("lists the home page articles with sort links that work without JavaScript and links to their edit pages", () => {
    const markup = page({ page: "admin", view: "articles" }, "?sort=likes&dir=desc");
    for (const article of sampleArticles) expect(markup).toContain(`href="/settings/articles/${article.id}">${article.title}</a>`);
    expect(markup).toMatch(/aria-sort="descending"[^>]*><a class="bu-table__sort" href="\/settings\?sort=likes&amp;dir=asc">/);
  });

  it("edits an article with fields named for the query, each showing where its value came from", () => {
    const markup = page({ page: "admin", view: "article", id: "a2" });
    for (const name of ["title", "excerpt", "author", "publishedAt", "price", "tags", "canonicalUrl", "comments", "recommend"]) {
      expect(markup, name).toContain(`name="${name}"`);
    }
    expect(markup).toContain('<input type="hidden" name="saved" value="1"/>');
    expect(markup).toContain("bu-prov--ai");
    expect(markup).toContain(">サイトの既定に従う<");
  });

  it("shows errors next to the fields and an error alert when the form comes back invalid", () => {
    const markup = page({ page: "admin", view: "article", id: "a1" }, "?saved=1&title=");
    expect(markup).toMatch(/role="alert" class="bu-alert bu-alert--error"/);
    expect(markup).toContain('id="field-title-error"');
  });

  it("shows a success alert and marks the values as entered by a person when the form comes back valid", () => {
    const markup = page({ page: "admin", view: "article", id: "a2" }, "?saved=1&title=山あいの町で過ごした一週間&comments=yes");
    expect(markup).toMatch(/role="status" class="bu-alert bu-alert--success"/);
    expect(markup).toContain('value="山あいの町で過ごした一週間"');
    const form = markup.match(/<form .*?<\/form>/)![0];
    expect(form).not.toContain("bu-prov--ai");
    expect(form).toContain("bu-prov--human");
  });

  it("lists the review queue with the article each suggestion is for", () => {
    const markup = page({ page: "admin", view: "review" });
    expect(markup).toContain(`href="/settings/review/rv-a1">${sampleArticles[0].title}</a>`);
  });

  it("decides a review with a GET form back to the same page, since the demo is served as static files", () => {
    const markup = page({ page: "admin", view: "reviewItem", id: "rv-a1" });
    const form = markup.match(/<form [^>]*>/)![0];
    expect(form).toContain('method="get"');
    expect(form).toContain('action="/settings/review/rv-a1"');
    const buttons = markup.match(/<button [^>]*>/g)!.filter((b) => b.includes('name="decision"'));
    expect(buttons.map((b) => b.match(/value="(\w+)"/)![1])).toEqual(["publish", "reject"]);
    expect(markup).toContain("bu-review");
    expect(markup).toContain("bu-timeline");
  });

  it("announces the decision after the form comes back", () => {
    expect(page({ page: "admin", view: "reviewItem", id: "rv-a1" }, "?decision=publish")).toMatch(/role="status" class="bu-alert bu-alert--success"/);
    expect(page({ page: "admin", view: "reviewItem", id: "rv-a1" }, "?decision=reject")).toMatch(/role="status" class="bu-alert bu-alert--info"/);
  });

  it("says so for an unknown article or review id", () => {
    expect(page({ page: "admin", view: "article", id: "nope" })).toContain("見つかりません");
    expect(page({ page: "admin", view: "reviewItem", id: "nope" })).toContain("見つかりません");
  });

  it("builds every link through the base path helpers", () => {
    expect([...source.matchAll(/(.{0,9})["'`]\/settings/g)].filter((m) => !m[1].endsWith("adminPath(")).map((m) => m[0])).toEqual([]);
  });
});
