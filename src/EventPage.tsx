import { EVENT_STATUS_BADGES, EntityHeader, PlaceCard, SourceAttribution, formatEventFee, getEventStatus } from "./components";
import { formatEventSchedule } from "./components/format";
import { withBase } from "./routes";
import { eventSources, findEvent, samplePlaces } from "./sampleEvents";
import { SiteHeader } from "./SiteHeader";
import "./App.css";

export function EventPage({ id, now }: { id: string; now: string }) {
  const event = findEvent(id);

  if (!event) {
    return (
      <div className="app">
        <SiteHeader />
        <main className="app__main app__article">
          <h1 className="app__missing">イベントが見つかりません</h1>
          <p>
            <a href={withBase("/events")}>イベントの一覧に戻る</a>
          </p>
        </main>
      </div>
    );
  }

  const place = event.placeId ? samplePlaces[event.placeId] : undefined;
  const venue = [event.venue, event.municipality].filter(Boolean).join("（") + (event.venue && event.municipality ? "）" : "");
  const rows = [
    { term: "日時", value: (event.schedule && formatEventSchedule(event.schedule)) ?? "日時不明" },
    { term: "場所", value: venue || "場所不明" },
    { term: "料金", value: formatEventFee(event.fee) },
    { term: "対象", value: event.audiences?.length ? event.audiences.join("、") : "記載なし" },
  ];

  return (
    <div className="app">
      <SiteHeader />
      <main className="app__main app__article">
        <EntityHeader
          breadcrumbs={[
            { label: "ホーム", href: withBase("/") },
            { label: "イベント", href: withBase("/events") },
            { label: event.title },
          ]}
          category={event.category}
          title={event.title}
          municipality={event.municipality}
          status={EVENT_STATUS_BADGES[getEventStatus(event, now)]}
          summary={event.summary}
          officialUrl={event.officialUrl}
          reservationUrl={event.reservationUrl}
        />
        <section className="app__detail">
          <h2>開催情報</h2>
          <dl className="app__facts">
            {rows.map((row) => (
              <div key={row.term}>
                <dt>{row.term}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>
        {place && (
          <section className="app__detail">
            <h2>会場</h2>
            <PlaceCard place={place} />
          </section>
        )}
        <SourceAttribution sources={eventSources} checkedAt={event.checkedAt} now={now} />
      </main>
    </div>
  );
}
