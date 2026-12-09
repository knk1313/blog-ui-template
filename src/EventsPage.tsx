import { EventCard, FilterPanel, Pagination, SortSelect, SourceAttribution, hiddenFieldsFrom } from "./components";
import { withBase } from "./routes";
import { EVENT_SORTS, eventFilterGroups, eventSources, eventsQuery } from "./sampleEvents";
import { SiteHeader } from "./SiteHeader";
import "./App.css";

const FILTER_NAMES = ["date", "category", "fee"];

export function EventsPage({ search, now }: { search: string; now: string }) {
  const listPath = withBase("/events");
  const params = new URLSearchParams(search);
  const result = eventsQuery(params, now);
  const values = Object.fromEntries([...new Set(params.keys())].map((k) => [k, params.getAll(k)]));
  const hrefFor = (page: number) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (page > 1) next.set("page", String(page));
    const query = next.toString();
    return query ? `${listPath}?${query}` : listPath;
  };

  return (
    <div className="app">
      <SiteHeader current={withBase("/events")} />
      <main className="app__main">
        <h1 className="app__page-title">イベントを探す</h1>
        <div className="app__events">
          <FilterPanel
            groups={eventFilterGroups(result.categoryCounts)}
            values={values}
            action={listPath}
            clearHref={listPath}
            hiddenFields={hiddenFieldsFrom(params, [...FILTER_NAMES, "page"])}
          />
          <div className="app__events-main">
            <div className="app__events-bar">
              <span>{result.total}件</span>
              <SortSelect
                options={EVENT_SORTS}
                value={params.get("sort")}
                action={listPath}
                hiddenFields={hiddenFieldsFrom(params, ["sort", "page"])}
              />
            </div>
            {result.items.length === 0 ? (
              <p className="app__empty">
                条件に合うイベントはありません。<a href={listPath}>条件をクリア</a>して探し直せます。
              </p>
            ) : (
              <div className="app__event-grid">
                {result.items.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    now={now}
                    headingLevel={2}
                    footer={<SourceAttribution variant="inline" sources={eventSources} checkedAt={event.checkedAt} now={now} />}
                  />
                ))}
              </div>
            )}
            <Pagination page={result.page} totalPages={result.totalPages} hrefFor={hrefFor} />
          </div>
        </div>
      </main>
    </div>
  );
}
