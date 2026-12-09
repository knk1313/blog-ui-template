import { ArticleCard, Tabs, Tag } from "./components";
import { withBase } from "./routes";
import { sampleArticles } from "./sampleArticles";
import { SiteHeader } from "./SiteHeader";
import "./App.css";

export function App() {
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
        <p className="app__note">
          部品の一覧は <a href={withBase("/canvas")}>/canvas</a> で見られます。
        </p>
      </main>
    </div>
  );
}
