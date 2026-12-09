import {
  AdminNav,
  Alert,
  Button,
  DataTable,
  FormField,
  PLACE_AMENITIES,
  ProvenanceBadge,
  ReviewComparison,
  RevisionTimeline,
  TriStateField,
  amenityLabel,
  type AdminNavItem,
  type DataTableColumn,
  type Provenance,
  type SortDirection,
} from "./components";
import { formatDateTime } from "./components/format";
import { adminPath, withBase, type Route } from "./routes";
import {
  MUNICIPALITY_OPTIONS,
  PLACE_CATEGORY_OPTIONS,
  allRevisions,
  attentionCount,
  findAdminPlace,
  findReviewEntry,
  optionLabel,
  readPlaceForm,
  reviewEntries,
  sortedAdminPlaces,
  sortedReviewEntries,
  type AdminPlace,
  type ReviewEntry,
} from "./sampleAdmin";
import "./AdminPage.css";

type AdminRoute = Extract<Route, { page: "admin" }>;

const CURRENT: Record<AdminRoute["view"], string | undefined> = {
  review: "review",
  reviewItem: "review",
  places: "places",
  place: "places",
  history: "history",
  missing: undefined,
};

const sortLink = (path: string) => (key: string, direction: SortDirection) => adminPath(`${path}?sort=${key}&dir=${direction}`);

function ReviewList({ params }: { params: URLSearchParams }) {
  const { rows, sort } = sortedReviewEntries(params);
  const columns: DataTableColumn<ReviewEntry>[] = [
    { key: "title", header: "名称", cell: (e) => e.title, sortKey: "title", width: "34%" },
    { key: "kind", header: "種類", cell: (e) => e.kind },
    { key: "source", header: "取り込み元", cell: (e) => <ProvenanceBadge source={e.source} /> },
    {
      key: "attention",
      header: "要確認",
      cell: (e) => (attentionCount(e) > 0 ? <strong className="admin__attention">{attentionCount(e)}件</strong> : "なし"),
      sortKey: "attention",
      align: "end",
    },
    { key: "importedAt", header: "取り込み日時", cell: (e) => formatDateTime(e.importedAt), sortKey: "importedAt", align: "end" },
  ];
  return (
    <>
      <h1 className="admin__title">確認待ち</h1>
      <Alert tone="info" title="AIと自動の処理が取り込んだ値は、人が確かめてから公開されます">
        要確認は、根拠が元のページに見つからなかった項目と、必須なのに空の項目の数です。
      </Alert>
      <DataTable
        caption="確認待ちの一覧"
        columns={columns}
        rows={rows}
        rowKey={(e) => e.id}
        rowHref={(e) => adminPath(`/review/${encodeURIComponent(e.id)}`)}
        sort={sort}
        sortHref={sortLink("")}
        empty="確認待ちはありません。"
      />
    </>
  );
}

function ReviewDetail({ id, params }: { id: string; params: URLSearchParams }) {
  const entry = findReviewEntry(id);
  if (!entry) return <Missing title="確認待ちが見つかりません" back={adminPath("")} backLabel="確認待ちの一覧に戻る" />;
  const decision = params.get("decision");
  const self = adminPath(`/review/${encodeURIComponent(entry.id)}`);
  return (
    <>
      <p className="admin__crumb">
        <a href={adminPath("")}>確認待ち</a> / {entry.kind}
      </p>
      <h1 className="admin__title">{entry.title}</h1>
      {decision === "publish" && (
        <Alert tone="success" title="公開しました" action={{ label: "確認待ちの一覧に戻る", href: adminPath("") }}>
          デモのため、実際には公開されません。
        </Alert>
      )}
      {decision === "reject" && (
        <Alert tone="info" title="差し戻しました" action={{ label: "確認待ちの一覧に戻る", href: adminPath("") }}>
          取り込んだ値は公開されず、今の値のまま残ります（デモのため、実際には変わりません）。
        </Alert>
      )}
      <ReviewComparison items={entry.items} />
      <form className="admin__decision" method="get" action={self}>
        <FormField type="textarea" name="note" label="メモ" description="差し戻すときは理由を書いておくと、次の取り込みで役に立ちます。" rows={3} />
        <div className="admin__buttons">
          <Button type="submit" name="decision" value="publish">
            公開する
          </Button>
          <Button type="submit" variant="secondary" name="decision" value="reject">
            差し戻す
          </Button>
        </div>
      </form>
      <RevisionTimeline revisions={entry.revisions} />
    </>
  );
}

function PlaceList({ params }: { params: URLSearchParams }) {
  const { rows, sort } = sortedAdminPlaces(params);
  const columns: DataTableColumn<AdminPlace>[] = [
    { key: "name", header: "名称", cell: (p) => p.name, sortKey: "name", width: "36%" },
    { key: "category", header: "種類", cell: (p) => optionLabel(PLACE_CATEGORY_OPTIONS, p.category) },
    { key: "municipality", header: "市町村", cell: (p) => optionLabel(MUNICIPALITY_OPTIONS, p.municipality) },
    { key: "updatedAt", header: "更新日時", cell: (p) => formatDateTime(p.updatedAt), sortKey: "updatedAt", align: "end" },
  ];
  return (
    <>
      <h1 className="admin__title">施設・スポット</h1>
      <DataTable
        caption="施設・スポットの一覧"
        columns={columns}
        rows={rows}
        rowKey={(p) => p.id}
        rowHref={(p) => adminPath(`/places/${encodeURIComponent(p.id)}`)}
        sort={sort}
        sortHref={sortLink("/places")}
      />
    </>
  );
}

function PlaceEdit({ id, params }: { id: string; params: URLSearchParams }) {
  const place = findAdminPlace(id);
  if (!place) return <Missing title="施設が見つかりません" back={adminPath("/places")} backLabel="施設の一覧に戻る" />;
  const form = readPlaceForm(place, params);
  const invalid = Object.keys(form.errors).length > 0;
  const source = (key: keyof AdminPlace["sources"]): Provenance | null => (form.submitted ? "human" : place.sources[key] ?? null);
  return (
    <>
      <p className="admin__crumb">
        <a href={adminPath("/places")}>施設・スポット</a> / 編集
      </p>
      <h1 className="admin__title">{place.name}</h1>
      {form.submitted && invalid && <Alert tone="error" title="保存できませんでした">赤く示した項目を直してから、もう一度保存してください。</Alert>}
      {form.submitted && !invalid && (
        <Alert tone="success" title="保存しました">
          デモのため、実際には保存されません。送った値は人の入力として扱い、出どころを「人」にしています。
        </Alert>
      )}
      <form className="admin__form" method="get" action={adminPath(`/places/${encodeURIComponent(place.id)}`)}>
        <input type="hidden" name="saved" value="1" />
        <section className="admin__section">
          <h2>基本の情報</h2>
          <FormField type="text" name="name" label="名称" required defaultValue={form.values.name} error={form.errors.name} source={source("name")} />
          <div className="admin__row">
            <FormField type="select" name="category" label="種類" options={PLACE_CATEGORY_OPTIONS} defaultValue={form.values.category} source={source("category")} />
            <FormField type="select" name="municipality" label="市町村" options={MUNICIPALITY_OPTIONS} defaultValue={form.values.municipality} source={source("municipality")} />
          </div>
          <FormField type="text" name="address" label="住所" defaultValue={form.values.address} source={source("address")} />
          <FormField type="text" name="hoursSummary" label="営業時間" description="例：9:30〜19:00（月曜休館）" defaultValue={form.values.hoursSummary} source={source("hoursSummary")} />
          <FormField type="url" name="officialUrl" label="公式サイト" defaultValue={form.values.officialUrl} error={form.errors.officialUrl} source={source("officialUrl")} />
        </section>
        <section className="admin__section">
          <h2>設備</h2>
          <p className="admin__note">分からないときは「不明」を選びます。どれも選ばないと「未確認」として保存されます。</p>
          <div className="admin__amenities">
            {PLACE_AMENITIES.map((key) => (
              <TriStateField
                key={key}
                name={`amenity-${key}`}
                label={amenityLabel(key, "yes")}
                value={form.amenities[key]}
                source={form.submitted ? "human" : place.amenitySources[key] ?? null}
              />
            ))}
          </div>
        </section>
        <div className="admin__buttons">
          <Button type="submit">保存する</Button>
          <a className="admin__cancel" href={adminPath("/places")}>
            一覧に戻る
          </a>
        </div>
      </form>
    </>
  );
}

function History() {
  return (
    <>
      <h1 className="admin__title">変更の履歴</h1>
      <RevisionTimeline
        title="すべての変更"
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
    { id: "review", label: "確認待ち", href: adminPath(""), count: reviewEntries.length },
    { id: "places", label: "施設・スポット", href: adminPath("/places") },
    { id: "history", label: "変更の履歴", href: adminPath("/history") },
  ];
  const view =
    route.view === "review" ? (
      <ReviewList params={params} />
    ) : route.view === "reviewItem" ? (
      <ReviewDetail id={route.id} params={params} />
    ) : route.view === "places" ? (
      <PlaceList params={params} />
    ) : route.view === "place" ? (
      <PlaceEdit id={route.id} params={params} />
    ) : route.view === "history" ? (
      <History />
    ) : (
      <Missing title="ページが見つかりません" back={adminPath("")} backLabel="確認待ちに戻る" />
    );

  return (
    <div className="admin">
      <header className="admin__header">
        <a className="admin__brand" href={adminPath("")}>
          地域情報DB 管理
        </a>
        <span className="admin__demo">デモ</span>
        <a className="admin__site" href={withBase("/")}>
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
