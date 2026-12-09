import { ArticleCard, EventCard, Tabs, Tag } from "./components";
import { adminPath, withBase } from "./routes";
import { sampleArticles } from "./sampleArticles";
import { homeEvents } from "./sampleEvents";
import { SiteHeader } from "./SiteHeader";
import "./App.css";

export function App({ now }: { now: string }) {
  return (
    <div className="app">
      <SiteHeader />
      <main className="app__main">
        <Tabs
          label="フィード"
          items={[
            { id: "recommended", label: "おすすめ" },
            { id: "following", label: "フォロー中" },
            { id: "latest", label: "新着" },
          ]}
        />
        <div className="app__tags">
          {["エッセイ", "家庭菜園", "旅行", "読書"].map((t) => (
            <Tag key={t} label={t} href="#" size="sm" />
          ))}
        </div>
        <div className="app__grid">
          {sampleArticles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
        <section className="app__section" aria-labelledby="home-events">
          <div className="app__section-head">
            <h2 id="home-events">地域のイベント</h2>
            <a href={withBase("/events")}>すべて見る</a>
          </div>
          <div className="app__event-grid">
            {homeEvents(now).map((event) => (
              <EventCard key={event.id} event={event} now={now} />
            ))}
          </div>
        </section>
        <p className="app__note">
          部品の一覧は <a href={withBase("/canvas")}>/canvas</a>、ブログの管理画面のデモは <a href={adminPath("")}>/settings</a> で見られます。
        </p>
      </main>
    </div>
  );
}
