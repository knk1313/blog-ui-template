import {
  AdminNav,
  Alert,
  Button,
  DataTable,
  FormField,
  ProvenanceBadge,
  ReviewComparison,
  RevisionTimeline,
  TriStateField,
  type AdminNavItem,
  type Article,
  type DataTableColumn,
  type Provenance,
  type SortDirection,
} from "./components";
import { formatDate, formatDateTime } from "./components/format";
import { adminPath, articlePath, withBase, type Route } from "./routes";
import {
  ADMIN_AUTHORS,
  ARTICLE_SETTING_FIELDS,
  allRevisions,
  articleRevisions,
  articleTitle,
  attentionCount,
  findAdminArticle,
  findReviewEntry,
  pendingCount,
  readArticleForm,
  reviewEntries,
  sortedArticles,
  sortedReviewEntries,
  type ArticleAdmin,
  type ReviewEntry,
} from "./canvas/samples/sampleAdmin";
import { sampleArticles } from "./canvas/samples/sampleArticles";
import "./AdminPage.css";

type AdminRoute = Extract<Route, { page: "admin" }>;

const CURRENT: Record<AdminRoute["view"], string | undefined> = {
  articles: "articles",
  article: "articles",
  review: "review",
  reviewItem: "review",
  history: "history",
  missing: undefined,
};

const yen = new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" });
const sortLink = (path: string) => (key: string, direction: SortDirection) => adminPath(`${path}?sort=${key}&dir=${direction}`);
const articleEdit = (id: string) => adminPath(`/articles/${encodeURIComponent(id)}`);
const reviewPage = (id: string) => adminPath(`/review/${encodeURIComponent(id)}`);

function ArticleList({ params }: { params: URLSearchParams }) {
  const { rows, sort } = sortedArticles(params);
  const columns: DataTableColumn<Article>[] = [
    { key: "title", header: "タイトル", cell: (a) => a.title, sortKey: "title", width: "40%" },
    { key: "author", header: "書き手", cell: (a) => a.author.name },
    { key: "publishedAt", header: "公開日", cell: (a) => formatDate(a.publishedAt), sortKey: "publishedAt", align: "end" },
    { key: "likes", header: "いいね", cell: (a) => a.likes.toLocaleString("ja-JP"), sortKey: "likes", align: "end" },
    { key: "price", header: "価格", cell: (a) => (a.price === undefined ? "無料" : yen.format(a.price)), align: "end" },
    {
      key: "pending",
      header: "確認待ち",
      cell: (a) => (pendingCount(a.id) > 0 ? <strong className="admin__attention">{pendingCount(a.id)}件</strong> : "なし"),
      align: "end",
    },
  ];
  return (
    <>
      <div className="admin__titlebar">
        <h1 className="admin__title">記事</h1>
        <Button type="button" size="sm">
          新しい記事を書く
        </Button>
      </div>
      <DataTable
        caption="記事の一覧"
        columns={columns}
        rows={rows}
        rowKey={(a) => a.id}
        rowHref={(a) => articleEdit(a.id)}
        sort={sort}
        sortHref={sortLink("")}
        empty="記事はまだありません。"
      />
    </>
  );
}

function ArticleEdit({ id, params }: { id: string; params: URLSearchParams }) {
  const found = findAdminArticle(id);
  if (!found) return <Missing title="記事が見つかりません" back={adminPath("")} backLabel="記事の一覧に戻る" />;
  const { article, admin } = found;
  const form = readArticleForm(article, admin, params);
  const invalid = Object.keys(form.errors).length > 0;
  const source = (key: keyof ArticleAdmin["sources"]): Provenance | null => (form.submitted ? "human" : admin.sources[key] ?? null);
  const pending = reviewEntries.filter((e) => e.articleId === article.id);
  return (
    <>
      <p className="admin__crumb">
        <a href={adminPath("")}>記事</a> / 編集
      </p>
      <div className="admin__titlebar">
        <h1 className="admin__title">{form.values.title || article.title}</h1>
        <a className="admin__site" href={articlePath(article.id)}>
          記事を見る
        </a>
      </div>
      {form.submitted && invalid && <Alert tone="error" title="保存できませんでした">赤く示した項目を直してから、もう一度保存してください。</Alert>}
      {form.submitted && !invalid && (
        <Alert tone="success" title="保存しました">
          デモのため、実際には保存されません。送った値は人の入力として扱い、出どころを「人」にしています。
        </Alert>
      )}
      {!form.submitted && pending.length > 0 && (
        <Alert tone="warning" title={`この記事には確認待ちの提案が${pending.length}件あります`} action={{ label: "提案を確認する", href: reviewPage(pending[0].id) }}>
          AIや自動の処理が出した値は、確認して公開するまで記事に反映されません。
        </Alert>
      )}
      <form className="admin__form" method="get" action={articleEdit(article.id)}>
        <input type="hidden" name="saved" value="1" />
        <section className="admin__section">
          <h2>本文の外の情報</h2>
          <FormField type="text" name="title" label="タイトル" required defaultValue={form.values.title} error={form.errors.title} source={source("title")} />
          <FormField
            type="textarea"
            name="excerpt"
            label="抜粋"
            description="記事のカードと、記事の冒頭のリード文に出ます。"
            rows={3}
            defaultValue={form.values.excerpt}
            source={source("excerpt")}
          />
          <FormField type="text" name="tags" label="タグ" description="読点（、）で区切ります。" defaultValue={form.values.tags} source={source("tags")} />
          <div className="admin__row">
            <FormField type="select" name="author" label="書き手" options={ADMIN_AUTHORS} defaultValue={form.values.author} required />
            <FormField type="date" name="publishedAt" label="公開日" defaultValue={form.values.publishedAt} />
          </div>
          <div className="admin__row">
            <FormField type="text" name="price" label="価格（円）" description="無料なら空にします。" defaultValue={form.values.price} error={form.errors.price} />
            <FormField
              type="url"
              name="canonicalUrl"
              label="元の掲載先"
              description="ほかのサイトに先に載せた記事なら、そのURLを入れます。"
              defaultValue={form.values.canonicalUrl}
              error={form.errors.canonicalUrl}
              source={source("canonicalUrl")}
            />
          </div>
        </section>
        <section className="admin__section">
          <h2>公開の設定</h2>
          <div className="admin__settings">
            {ARTICLE_SETTING_FIELDS.map((field) => (
              <TriStateField
                key={field.key}
                name={field.key}
                label={field.label}
                labels={field.labels}
                description={field.description}
                value={form.settings[field.key]}
              />
            ))}
          </div>
        </section>
        <div className="admin__buttons">
          <Button type="submit">保存する</Button>
          <a className="admin__cancel" href={adminPath("")}>
            一覧に戻る
          </a>
        </div>
      </form>
      <RevisionTimeline revisions={articleRevisions[article.id] ?? []} />
    </>
  );
}

function ReviewList({ params }: { params: URLSearchParams }) {
  const { rows, sort } = sortedReviewEntries(params);
  const columns: DataTableColumn<ReviewEntry>[] = [
    { key: "article", header: "記事", cell: (e) => articleTitle(e.articleId), sortKey: "article", width: "36%" },
    { key: "kind", header: "提案の中身", cell: (e) => e.kind },
    { key: "source", header: "出どころ", cell: (e) => <ProvenanceBadge source={e.source} /> },
    {
      key: "attention",
      header: "要確認",
      cell: (e) => (attentionCount(e) > 0 ? <strong className="admin__attention">{attentionCount(e)}件</strong> : "なし"),
      sortKey: "attention",
      align: "end",
    },
    { key: "importedAt", header: "受け取った日時", cell: (e) => formatDateTime(e.importedAt), sortKey: "importedAt", align: "end" },
  ];
  return (
    <>
      <h1 className="admin__title">確認待ち</h1>
      <Alert tone="info" title="AIや自動の処理が出した値は、人が確かめてから記事に反映されます">
        要確認は、根拠が本文やリンク先に見つからなかった項目と、必須なのに空の項目の数です。
      </Alert>
      <DataTable
        caption="確認待ちの一覧"
        columns={columns}
        rows={rows}
        rowKey={(e) => e.id}
        rowHref={(e) => reviewPage(e.id)}
        sort={sort}
        sortHref={sortLink("/review")}
        empty="確認待ちはありません。"
      />
    </>
  );
}

function ReviewDetail({ id, params }: { id: string; params: URLSearchParams }) {
  const entry = findReviewEntry(id);
  if (!entry) return <Missing title="確認待ちが見つかりません" back={adminPath("/review")} backLabel="確認待ちの一覧に戻る" />;
  const decision = params.get("decision");
  const back = { label: "確認待ちの一覧に戻る", href: adminPath("/review") };
  return (
    <>
      <p className="admin__crumb">
        <a href={adminPath("/review")}>確認待ち</a> / {entry.kind}
      </p>
      <div className="admin__titlebar">
        <h1 className="admin__title">{articleTitle(entry.articleId)}</h1>
        <a className="admin__site" href={articleEdit(entry.articleId)}>
          記事を編集する
        </a>
      </div>
      {decision === "publish" && (
        <Alert tone="success" title="記事に反映しました" action={back}>
          デモのため、実際には反映されません。
        </Alert>
      )}
      {decision === "reject" && (
        <Alert tone="info" title="差し戻しました" action={back}>
          提案は記事に反映されず、今の値のまま残ります（デモのため、実際には変わりません）。
        </Alert>
      )}
      <ReviewComparison title={entry.kind} items={entry.items} />
      <form className="admin__decision" method="get" action={reviewPage(entry.id)}>
        <FormField type="textarea" name="note" label="メモ" description="差し戻すときは理由を書いておくと、次の提案の役に立ちます。" rows={3} />
        <div className="admin__buttons">
          <Button type="submit" name="decision" value="publish">
            記事に反映する
          </Button>
          <Button type="submit" variant="secondary" name="decision" value="reject">
            差し戻す
          </Button>
        </div>
      </form>
      <RevisionTimeline title="この記事の変更の履歴" revisions={articleRevisions[entry.articleId] ?? []} />
    </>
  );
}

function History() {
  return (
    <>
      <h1 className="admin__title">変更の履歴</h1>
      <RevisionTimeline
        title="すべての記事"
        revisions={allRevisions.map((r) => ({ ...r, reason: r.reason ? `${r.target}：${r.reason}` : r.target }))}
      />
    </>
  );
}

function Missing({ title, back, backLabel }: { title: string; back: string; backLabel: string }) {
  return (
    <>
      <h1 className="admin__title">{title}</h1>
      <p>
        <a href={back}>{backLabel}</a>
      </p>
    </>
  );
}

export function AdminPage({ route, search }: { route: AdminRoute; search: string }) {
  const params = new URLSearchParams(search);
  const items: AdminNavItem[] = [
    { id: "articles", label: "記事", href: adminPath(""), count: sampleArticles.length, inTotal: false },
    { id: "review", label: "確認待ち", href: adminPath("/review"), count: reviewEntries.length },
    { id: "history", label: "変更の履歴", href: adminPath("/history") },
  ];
  const view =
    route.view === "articles" ? (
      <ArticleList params={params} />
    ) : route.view === "article" ? (
      <ArticleEdit id={route.id} params={params} />
    ) : route.view === "review" ? (
      <ReviewList params={params} />
    ) : route.view === "reviewItem" ? (
      <ReviewDetail id={route.id} params={params} />
    ) : route.view === "history" ? (
      <History />
    ) : (
      <Missing title="ページが見つかりません" back={adminPath("")} backLabel="記事の一覧に戻る" />
    );

  return (
    <div className="admin">
      <header className="admin__header">
        <a className="admin__brand" href={adminPath("")}>
          Blog UI 管理
        </a>
        <span className="admin__demo">デモ</span>
        <a className="admin__site admin__site--end" href={withBase("/")}>
          サイトを見る
        </a>
      </header>
      <div className="admin__body">
        <AdminNav items={items} current={CURRENT[route.view]} />
        <main className="admin__main">{view}</main>
      </div>
    </div>
  );
}
