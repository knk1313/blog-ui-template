import { ArticleCard, Button, PenIcon, SearchField, Tabs, Tag, type Article } from "./components";
import "./App.css";

const author = { name: "山田 ことり", avatar: "/samples/avatar-1.svg" };

const feed: Article[] = [
  {
    id: "a1",
    title: "朝の30分で文章を書く習慣を続けるためにやめた3つのこと",
    excerpt: "毎朝書くと決めてから半年。続けるために足したことより、やめたことのほうが効いていました。",
    href: "#",
    thumbnail: "/samples/cover-1.svg",
    author,
    publishedAt: "2026-11-28T09:00:00+09:00",
    likes: 128,
  },
  {
    id: "a2",
    title: "山あいの町で過ごした一週間の記録",
    excerpt: "朝は霧、昼は畑、夜は図書館。小さな町の時間の流れ方について。",
    href: "#",
    thumbnail: "/samples/cover-2.svg",
    author: { name: "佐藤 みなと", avatar: "/samples/avatar-2.svg" },
    publishedAt: "2026-11-20T09:00:00+09:00",
    likes: 64,
    price: 300,
  },
  {
    id: "a3",
    title: "ベランダ菜園、冬越しの準備",
    excerpt: "寒くなる前にやっておくと春が楽になる、土と鉢の手入れ。",
    href: "#",
    thumbnail: "/samples/cover-3.svg",
    author,
    publishedAt: "2026-11-12T09:00:00+09:00",
    likes: 42,
  },
];

export function App() {
  return (
    <div className="app">
      <header className="app__header">
        <a className="app__logo" href="/">
          Blog UI
        </a>
        <SearchField size="sm" label="記事を検索" placeholder="キーワードで検索" />
        <Button size="sm" iconStart={<PenIcon size={16} />}>
          投稿
        </Button>
      </header>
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
          {feed.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
        <p className="app__note">
          部品の一覧は <a href="/canvas">/canvas</a> で見られます。
        </p>
      </main>
    </div>
  );
}
