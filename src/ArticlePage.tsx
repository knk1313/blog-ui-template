import { useState, type ReactNode } from "react";
import {
  ArticleActions,
  ArticleHeader,
  AuthorProfileCard,
  Breadcrumb,
  CodeBlock,
  LinkCard,
  LinkIcon,
  Prose,
  TableOfContents,
  Tag,
  type MenuItem,
  type TocItem,
} from "./components";
import { useHashTarget } from "./hashTarget";
import { adminPath, withBase } from "./routes";
import { authorBios, findArticle } from "./canvas/samples/sampleArticles";
import { SiteHeader } from "./SiteHeader";
import "./App.css";

interface Section extends TocItem {
  body: ReactNode;
}

const sections: Section[] = [
  {
    id: "intro",
    label: "はじめに",
    level: 2,
    body: (
      <p>
        この記事は、部品の見た目を確かめるための<strong>見本の記事</strong>です。本文の書式、目次、コード、リンクのカードを一通り並べています。
      </p>
    ),
  },
  {
    id: "how",
    label: "続けるための工夫",
    level: 2,
    body: (
      <>
        <p>決めたのは次の3つだけです。</p>
        <ol>
          <li>書く場所を固定する</li>
          <li>書き始める時刻を固定する</li>
          <li>書き終える分量を決めない</li>
        </ol>
      </>
    ),
  },
  {
    id: "place",
    label: "場所を固定する",
    level: 3,
    body: (
      <blockquote>どこで書くかを毎朝考えないだけで、始めるまでの時間が短くなった。</blockquote>
    ),
  },
  {
    id: "time",
    label: "時刻を固定する",
    level: 3,
    body: (
      <p>
        目覚ましの<code>6:30</code>から30分を書く時間にしました。
      </p>
    ),
  },
  {
    id: "record",
    label: "記録を残す",
    level: 2,
    body: <p>書いた日を記録するスクリプトを用意しています。</p>,
  },
  {
    id: "end",
    label: "おわりに",
    level: 2,
    body: <p>半年続いたので、次の半年も同じやり方で続けてみます。</p>,
  },
];

const recordScript = `const days = JSON.parse(localStorage.getItem("days") ?? "[]");
days.push(new Date().toISOString().slice(0, 10));
localStorage.setItem("days", JSON.stringify(days));
`;

const menuItems: MenuItem[] = [
  { id: "copy", label: "リンクをコピー", icon: <LinkIcon size={16} /> },
  { id: "report", label: "報告する", disabled: true },
];

const tags = ["エッセイ", "習慣", "文章"];

export function ArticlePage({ id }: { id: string }) {
  const article = findArticle(id);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  useHashTarget();

  if (!article) {
    return (
      <div className="app">
        <SiteHeader />
        <main className="app__main app__article">
          <h1 className="app__missing">記事が見つかりません</h1>
          <p>
            <a href={withBase("/")}>ホームに戻る</a>
          </p>
        </main>
      </div>
    );
  }

  const actions = (
    <ArticleActions
      likes={article.likes}
      liked={liked}
      onLikedChange={setLiked}
      bookmarked={bookmarked}
      onBookmarkedChange={setBookmarked}
      menuItems={menuItems}
    />
  );

  return (
    <div className="app">
      <SiteHeader />
      <main className="app__main app__article">
        <div className="app__article-bar">
          <Breadcrumb items={[{ label: "ホーム", href: withBase("/") }, { label: article.title }]} />
          <a className="app__edit" href={adminPath(`/articles/${encodeURIComponent(article.id)}`)}>
            管理画面で編集する
          </a>
        </div>
        <ArticleHeader
          title={article.title}
          author={article.author}
          publishedAt={article.publishedAt}
          cover={article.thumbnail}
          lead={article.excerpt}
        />
        {actions}
        <TableOfContents items={sections} />
        <Prose>
          {sections.map((section) => {
            const Heading = section.level === 2 ? "h2" : "h3";
            return (
              <section key={section.id}>
                <Heading id={section.id}>{section.label}</Heading>
                {section.body}
              </section>
            );
          })}
        </Prose>
        <CodeBlock code={recordScript} language="js" filename="record.js" showLineNumbers />
        <LinkCard
          href="https://example.com/"
          title="外部リンクのカードの見本"
          description="example.com は説明用に予約されたドメインです。"
          thumbnail={withBase("/samples/link-thumb.svg")}
        />
        <div className="app__tags">
          {tags.map((t) => (
            <Tag key={t} label={t} href="#" size="sm" />
          ))}
        </div>
        {actions}
        <AuthorProfileCard author={article.author} bio={authorBios[article.author.name]} />
      </main>
    </div>
  );
}
