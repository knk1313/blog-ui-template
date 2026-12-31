import type { Route } from "./routes";
import { articleTitle, findAdminArticle, findReviewEntry } from "./canvas/samples/sampleAdmin";
import { findArticle } from "./canvas/samples/sampleArticles";
import { findEvent } from "./sampleEvents";

export function pageTitle(route: Route, siteName: string): string {
  const name = pageName(route);
  return name ? `${name} | ${siteName}` : siteName;
}

function pageName(route: Route): string | null {
  switch (route.page) {
    case "home":
      return null;
    case "canvas":
      return "部品の一覧";
    case "article":
      return findArticle(route.id)?.title ?? "記事が見つかりません";
    case "events":
      return "イベントを探す";
    case "event":
      return findEvent(route.id)?.title ?? "イベントが見つかりません";
    case "admin":
      return adminName(route);
  }
}

function adminName(route: Extract<Route, { page: "admin" }>): string {
  switch (route.view) {
    case "articles":
      return "記事の一覧";
    case "article": {
      const found = findAdminArticle(route.id);
      return found ? `${found.article.title}（編集）` : "記事が見つかりません";
    }
    case "review":
      return "確認待ち";
    case "reviewItem": {
      const entry = findReviewEntry(route.id);
      return entry ? `${articleTitle(entry.articleId)}（${entry.kind}）` : "確認待ちが見つかりません";
    }
    case "history":
      return "変更の履歴";
    case "missing":
      return "ページが見つかりません";
  }
}
