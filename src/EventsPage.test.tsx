import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { EventPage } from "./EventPage";
import { EventsPage } from "./EventsPage";
import { EVENTS_PAGE_SIZE, eventsQuery, sampleEvents } from "./sampleEvents";

const NOW = "2026-12-09T12:00:00+09:00";
const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const ids = (search: string) => eventsQuery(new URLSearchParams(search), NOW).items.map((e) => e.id);

describe("sample events", () => {
  it("use unique ids and link each card to its own detail page", () => {
    expect(new Set(sampleEvents.map((e) => e.id)).size).toBe(sampleEvents.length);
    for (const event of sampleEvents) expect(event.href).toBe(`/events/${event.id}`);
  });

  it("fill more than two pages, so paging can be tried", () => {
    expect(sampleEvents.length).toBeGreaterThan(EVENTS_PAGE_SIZE * 2);
  });
});

describe("eventsQuery", () => {
  const all = (search: string) => {
    const params = new URLSearchParams(search);
    params.delete("page");
    const result = eventsQuery(params, NOW);
    return Array.from({ length: result.totalPages }, (_, i) => {
      params.set("page", String(i + 1));
      return eventsQuery(params, NOW).items;
    }).flat();
  };

  it("keeps an event if it matches any of the checked categories", () => {
    const found = all("category=nature&category=music");
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((e) => e.categoryId === "nature" || e.categoryId === "music")).toBe(true);
  });

  it("ignores category values that no option offers, as the filter form does", () => {
    expect(all("category=nope").length).toBe(sampleEvents.length);
  });

  it("filters by fee, treating an unknown fee as matching neither free nor paid", () => {
    expect(all("fee=free").every((e) => e.fee?.kind === "free")).toBe(true);
    expect(all("fee=paid").every((e) => e.fee?.kind === "paid")).toBe(true);
    expect(all("fee=").length).toBe(sampleEvents.length);
  });

  it("keeps events that overlap today, this weekend or this month in Japan time", () => {
    expect(all("date=today").map((e) => e.id).sort()).toEqual(["ev-illumination", "ev-lecture", "ev-library"]);
    expect(all("date=weekend").map((e) => e.id)).toContain("ev-star");
    expect(all("date=today").map((e) => e.id)).not.toContain("ev-star");
    expect(all("date=month").map((e) => e.id)).not.toContain("ev-newyear");
  });

  it("leaves out events with no schedule from date filters, instead of guessing their date", () => {
    for (const date of ["today", "weekend", "month"]) expect(all(`date=${date}`).map((e) => e.id), date).not.toContain("ev-unknown");
  });

  it("sorts by start date by default, with unknown dates last", () => {
    const found = all("");
    expect(found.at(-1)!.id).toBe("ev-unknown");
  });

  it("sorts by the newest listing with sort=new", () => {
    const found = all("sort=new");
    const listed = found.map((e) => e.listedAt);
    expect([...listed].sort().reverse()).toEqual(listed);
  });

  it("shows a fixed number per page and clamps a page outside the range", () => {
    expect(ids("")).toHaveLength(EVENTS_PAGE_SIZE);
    const last = eventsQuery(new URLSearchParams("page=999"), NOW);
    expect(last.page).toBe(last.totalPages);
    expect(eventsQuery(new URLSearchParams("page=abc"), NOW).page).toBe(1);
  });

  it("counts the events in each category under the other conditions", () => {
    const { categoryCounts } = eventsQuery(new URLSearchParams("fee=free"), NOW);
    expect(Object.values(categoryCounts).reduce((a, b) => a + b, 0)).toBe(all("fee=free").length);
  });
});

describe("events page", () => {
  const markup = html(<EventsPage search="?category=nature&sort=date&page=1" now={NOW} />);

  it("has one h1 and links every card to its detail page", () => {
    expect(markup.match(/<h1[^>]*>/g)).toHaveLength(1);
    expect(markup).toMatch(/<a href="\/events\/ev-[^"]+">/);
  });

  it("checks the conditions from the URL in the filter form and keeps the order in a hidden field", () => {
    const nature = markup.match(/<input type="checkbox" name="category"[^>]*value="nature"[^>]*>/)![0];
    expect(nature).toContain('checked=""');
    expect(markup).toContain('<input type="hidden" name="sort" value="date"/>');
  });

  it("keeps the conditions in a hidden field of the sort form, and drops the page so a new order starts from page 1", () => {
    const sortForm = markup.match(/<form class="bu-sort".*?<\/form>/)![0];
    expect(sortForm).toContain('<input type="hidden" name="category" value="nature"/>');
    expect(sortForm).not.toContain('name="page"');
  });

  it("builds page links that keep the conditions", () => {
    const many = html(<EventsPage search="?sort=new" now={NOW} />);
    expect(many).toContain('href="/events?sort=new&amp;page=2"');
  });

  it("says so when nothing matches, with a way to clear the conditions", () => {
    const none = html(<EventsPage search="?category=sports&date=today" now={NOW} />);
    expect(none).not.toContain("bu-event__title");
    expect(none).toContain("条件に合うイベントはありません");
    expect(none).toMatch(/<a [^>]*href="\/events"[^>]*>条件をクリア/);
  });
});

describe("event detail page", () => {
  it("shows the event name as the only h1 with the venue and the sources", () => {
    const markup = html(<EventPage id="ev-star" now={NOW} />);
    expect(markup.match(/<h1[^>]*>/g)).toHaveLength(1);
    expect(markup).toContain('<a href="/events">イベント</a>');
    expect(markup).toContain("bu-place");
    expect(markup).toContain("bu-source--full");
  });

  it("shows a not-found message with a way back for an unknown id", () => {
    const markup = html(<EventPage id="missing" now={NOW} />);
    expect(markup).toContain("イベントが見つかりません");
    expect(markup).toContain('href="/events"');
  });
});

describe("home page", () => {
  it("shows a few events and links to the full list", () => {
    const markup = html(<App now={NOW} />);
    expect(markup.match(/class="bu-event /g)?.length).toBe(4);
    expect(markup).toContain('href="/events"');
  });

  it("says so when every sample event is over, instead of leaving the heading with nothing under it, and still links to the full list", () => {
    const markup = html(<App now="2027-02-01T12:00:00+09:00" />);
    expect(markup).not.toMatch(/class="bu-event /);
    expect(markup).toContain("これから開かれるイベントはありません");
    expect(markup).toContain('href="/events"');
  });
});
