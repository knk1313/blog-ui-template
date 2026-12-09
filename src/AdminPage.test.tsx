import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AdminPage } from "./AdminPage";
import source from "./AdminPage.tsx?raw";
import { adminPlaces, readPlaceForm, reviewEntries, sortedReviewEntries } from "./sampleAdmin";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const page = (route: React.ComponentProps<typeof AdminPage>["route"], search = "") => html(<AdminPage route={route} search={search} />);

describe("admin demo data", () => {
  it("sorts the review queue by import time, newest first, by default", () => {
    const { rows, sort } = sortedReviewEntries(new URLSearchParams());
    expect(sort).toEqual({ key: "importedAt", direction: "desc" });
    expect(rows.map((r) => r.importedAt)).toEqual([...rows.map((r) => r.importedAt)].sort().reverse());
  });

  it("ignores an unknown sort key or direction instead of failing", () => {
    expect(sortedReviewEntries(new URLSearchParams("sort=evil&dir=up")).sort).toEqual({ key: "importedAt", direction: "desc" });
  });

  it("keeps the stored values until the form is submitted", () => {
    const place = adminPlaces[0];
    const form = readPlaceForm(place, new URLSearchParams());
    expect(form.submitted).toBe(false);
    expect(form.values.name).toBe(place.name);
    expect(form.errors).toEqual({});
  });

  it("reports an empty name and a URL that is not http, and keeps what was typed", () => {
    const form = readPlaceForm(adminPlaces[0], new URLSearchParams("saved=1&name=++&officialUrl=javascript:alert(1)&amenity-wifi=no"));
    expect(form.errors.name).toBe("名称を入力してください");
    expect(form.errors.officialUrl).toContain("https://");
    expect(form.values.officialUrl).toBe("javascript:alert(1)");
    expect(form.amenities.wifi).toBe("no");
  });

  it("treats an amenity the form did not send, or sent with a strange value, as undecided", () => {
    const form = readPlaceForm(adminPlaces[0], new URLSearchParams("saved=1&name=a&amenity-power=maybe"));
    expect(form.amenities.power).toBeNull();
    expect(form.amenities.wifi).toBeNull();
  });
});

describe("admin demo pages", () => {
  it("shows the admin menu on every view with the current page marked", () => {
    expect(page({ page: "admin", view: "review" })).toMatch(/href="\/settings" aria-current="page"/);
    expect(page({ page: "admin", view: "places" })).toMatch(/href="\/settings\/places" aria-current="page"/);
    expect(page({ page: "admin", view: "missing" })).toContain('aria-label="管理メニュー"');
  });

  it("gives every view exactly one h1", () => {
    for (const route of [
      { page: "admin", view: "review" },
      { page: "admin", view: "places" },
      { page: "admin", view: "history" },
      { page: "admin", view: "missing" },
      { page: "admin", view: "reviewItem", id: reviewEntries[0].id },
      { page: "admin", view: "place", id: adminPlaces[0].id },
    ] as const) {
      expect(page(route).match(/<h1[^>]*>/g), JSON.stringify(route)).toHaveLength(1);
    }
  });

  it("counts the review queue in the menu", () => {
    expect(page({ page: "admin", view: "review" })).toContain(`<span aria-hidden="true">${reviewEntries.length}</span>`);
  });

  it("sorts the review queue with links that keep working without JavaScript", () => {
    const markup = page({ page: "admin", view: "review" }, "?sort=title&dir=asc");
    expect(markup).toMatch(/aria-sort="ascending"[^>]*><a class="bu-table__sort" href="\/settings\?sort=title&amp;dir=desc">/);
    expect(markup).toContain(`href="/settings/review/${reviewEntries[0].id}"`);
  });

  it("decides a review with a GET form back to the same page, since the demo is served as static files", () => {
    const markup = page({ page: "admin", view: "reviewItem", id: "rv-star" });
    expect(markup).toMatch(/<form [^>]*method="get"[^>]*action="\/settings\/review\/rv-star"|<form [^>]*action="\/settings\/review\/rv-star"[^>]*method="get"/);
    const buttons = markup.match(/<button [^>]*>/g)!.filter((b) => b.includes('name="decision"'));
    expect(buttons.map((b) => b.match(/value="(\w+)"/)![1])).toEqual(["publish", "reject"]);
    expect(buttons.every((b) => b.includes('type="submit"'))).toBe(true);
    expect(markup).toContain("bu-review");
    expect(markup).toContain("bu-timeline");
  });

  it("announces the decision after the form comes back", () => {
    expect(page({ page: "admin", view: "reviewItem", id: "rv-star" }, "?decision=publish")).toMatch(/role="status" class="bu-alert bu-alert--success"/);
    expect(page({ page: "admin", view: "reviewItem", id: "rv-star" }, "?decision=reject")).toMatch(/role="status" class="bu-alert bu-alert--info"/);
  });

  it("edits a place with fields named for the query, each showing where its value came from", () => {
    const markup = page({ page: "admin", view: "place", id: "pl-library" });
    for (const name of ["name", "category", "municipality", "address", "hoursSummary", "officialUrl", "amenity-wifi"]) {
      expect(markup, name).toContain(`name="${name}"`);
    }
    expect(markup).toContain('<input type="hidden" name="saved" value="1"/>');
    expect(markup).toContain("bu-prov--opendata");
  });

  it("shows the errors next to the fields and an error alert when the form comes back invalid", () => {
    const markup = page({ page: "admin", view: "place", id: "pl-library" }, "?saved=1&name=");
    expect(markup).toMatch(/role="alert" class="bu-alert bu-alert--error"/);
    expect(markup).toContain('id="field-name-error"');
  });

  it("shows a success alert, marking the values as entered by a person, when the form comes back valid", () => {
    const markup = page({ page: "admin", view: "place", id: "pl-library" }, "?saved=1&name=中央図書館&amenity-wifi=yes");
    expect(markup).toMatch(/role="status" class="bu-alert bu-alert--success"/);
    expect(markup).toContain('value="中央図書館"');
    expect(markup).not.toContain("bu-prov--opendata");
  });

  it("says so for an unknown review or place id", () => {
    expect(page({ page: "admin", view: "reviewItem", id: "nope" })).toContain("見つかりません");
    expect(page({ page: "admin", view: "place", id: "nope" })).toContain("見つかりません");
  });

  it("builds every link through the base path helpers", () => {
    expect([...source.matchAll(/(.{0,9})["'`]\/settings/g)].filter((m) => !m[1].endsWith("adminPath(")).map((m) => m[0])).toEqual([]);
  });
});
