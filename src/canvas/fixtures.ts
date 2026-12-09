/** Sample data for canvas previews. Local, fictional and read-only. */
import type { Article, Author, MenuItem, TabItem } from "../components";

export const authors = {
  withAvatar: { name: "山田 ことり", avatar: "/samples/avatar-1.svg" },
  withLink: { name: "佐藤 みなと", avatar: "/samples/avatar-2.svg", href: "#group-avatar" },
  initialOnly: { name: "鈴木 はるか" },
} satisfies Record<string, Author>;

export const PUBLISHED_AT = "2026-11-28T09:00:00+09:00";

export const baseArticle: Article = {
  id: "sample-1",
  title: "朝の30分で文章を書く習慣を続けるためにやめた3つのこと",
  excerpt:
    "毎朝書くと決めてから半年。続けるために足したことより、やめたことのほうが効いていました。道具、時間、そして完璧主義の話です。",
  href: "/n/sample-1",
  thumbnail: "/samples/cover-1.svg",
  author: authors.withAvatar,
  publishedAt: PUBLISHED_AT,
  likes: 128,
};

export const articles = {
  base: baseArticle,
  noThumbnail: { ...baseArticle, id: "sample-2", thumbnail: undefined },
  paid: { ...baseArticle, id: "sample-3", price: 300, thumbnail: "/samples/cover-2.svg" },
  longTitle: {
    ...baseArticle,
    id: "sample-4",
    thumbnail: "/samples/cover-3.svg",
    title:
      "週末だけの家庭菜園を3年続けてわかった、狭いベランダでもハーブとミニトマトを毎年きちんと収穫するための土と水と日当たりの話",
  },
  noExcerpt: { ...baseArticle, id: "sample-5", excerpt: undefined },
} satisfies Record<string, Article>;

export const feedTabs: TabItem[] = [
  { id: "recommended", label: "おすすめ" },
  { id: "following", label: "フォロー中" },
  { id: "popular", label: "人気" },
  { id: "latest", label: "新着" },
];

export const feedTabsWithCounts: TabItem[] = [
  { id: "articles", label: "記事", count: 42 },
  { id: "magazines", label: "マガジン", count: 3 },
  { id: "likes", label: "いいね", count: 318 },
];

export const feedTabsWithPanels: TabItem[] = [
  { id: "about", label: "紹介", content: "週末の家庭菜園と、朝の文章習慣について書いています。" },
  { id: "links", label: "リンク", content: "連絡はプロフィールのフォームからお願いします。" },
];

export const manyTabs: TabItem[] = [
  "すべて",
  "エッセイ",
  "料理",
  "旅行",
  "読書",
  "テクノロジー",
  "デザイン",
  "子育て",
  "仕事",
  "音楽",
].map((label, i) => ({ id: `topic-${i}`, label }));

export const longDialogText = Array.from(
  { length: 12 },
  (_, i) => `${i + 1}. 引用するときは出典を明記し、本文の主従関係が保たれる範囲にとどめてください。`,
);

/** Menu items without live side effects; the link stays on the canvas. */
export function articleMenuItems(icons: {
  link: MenuItem["icon"];
  bookmark: MenuItem["icon"];
  open: MenuItem["icon"];
  flag: MenuItem["icon"];
  trash: MenuItem["icon"];
}): MenuItem[] {
  return [
    { id: "copy", label: "リンクをコピー", icon: icons.link },
    { id: "save", label: "保存する", icon: icons.bookmark },
    { id: "open", label: "記事を開く", icon: icons.open, href: "/n/sample-1" },
    { id: "report", label: "報告する", icon: icons.flag, disabled: true },
    { id: "delete", label: "削除する", icon: icons.trash, danger: true },
  ];
}
