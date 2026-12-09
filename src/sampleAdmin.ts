import {
  PLACE_AMENITIES,
  isHttpUrl,
  reviewFlags,
  type AmenityAvailability,
  type PlaceAmenityKey,
  type Provenance,
  type ReviewItem,
  type Revision,
  type SortDirection,
} from "./components";

export interface ReviewEntry {
  id: string;
  title: string;
  kind: "イベント" | "施設";
  source: Provenance;
  importedAt: string;
  items: ReviewItem[];
  revisions: Revision[];
}

const starItems: ReviewItem[] = [
  {
    key: "title",
    label: "名称",
    current: "冬の星空観察会",
    incoming: "冬の星空観察会 〜ふたご座流星群を見よう〜",
    source: "ai",
    evidence: "冬の星空観察会 〜ふたご座流星群を見よう〜 を開催します。",
    evidenceUrl: "https://example.com/events/star",
    evidenceFound: true,
    required: true,
  },
  {
    key: "date",
    label: "開催日時",
    current: "2026/12/12(土) 18:00〜20:00",
    incoming: "2026/12/12(土) 18:00〜20:00",
    source: "opendata",
    evidence: "開催日：2026年12月12日（土）18時〜20時",
    evidenceUrl: "https://example.com/opendata/events.csv",
    evidenceFound: true,
    required: true,
  },
  {
    key: "fee",
    label: "料金",
    current: "有料 ￥500（中学生以下無料）",
    incoming: "無料",
    source: "ai",
    evidence: "参加費は無料です。",
    evidenceUrl: "https://example.com/events/star",
    evidenceFound: false,
  },
  {
    key: "summary",
    label: "概要",
    current: "ふたご座流星群を望遠鏡で観察します。",
    incoming: "ふたご座流星群が見ごろを迎える夜に、天文台の望遠鏡で冬の星座と流星を観察します。",
    source: "ai",
    evidence:
      "12月のふたご座流星群にあわせて、冬の星空観察会を開きます。天文台の口径60cmの望遠鏡で冬の星座を案内したあと、屋上で流星を観察します。雨天・曇天のときは館内でプラネタリウムの解説を行います。防寒具をお持ちください。",
    evidenceUrl: "https://example.com/events/star",
    evidenceFound: true,
  },
];

const starRevisions: Revision[] = [
  {
    id: "star-1",
    at: "2026-11-20T03:00:00+09:00",
    actor: "opendata",
    reason: "みなみ市オープンデータの定期取り込み",
    changes: [
      { field: "名称", before: null, after: "冬の星空観察会" },
      { field: "開催日時", before: null, after: "2026/12/12(土) 18:00〜20:00" },
    ],
  },
  {
    id: "star-2",
    at: "2026-11-21T10:15:00+09:00",
    actor: "human",
    actorName: "佐藤",
    reason: "公式サイトで料金を確認して確定",
    changes: [{ field: "料金", before: null, after: "有料 ￥500（中学生以下無料）" }],
  },
  {
    id: "star-3",
    at: "2026-12-08T03:00:00+09:00",
    actor: "ai",
    reason: "公式サイトの告知文から抽出（確認待ち）",
    changes: [
      { field: "名称", before: "冬の星空観察会", after: "冬の星空観察会 〜ふたご座流星群を見よう〜" },
      { field: "料金", before: "有料 ￥500（中学生以下無料）", after: "無料" },
    ],
  },
];

export const reviewEntries: ReviewEntry[] = [
  {
    id: "rv-star",
    title: "冬の星空観察会",
    kind: "イベント",
    source: "ai",
    importedAt: "2026-12-08T03:00:00+09:00",
    items: starItems,
    revisions: starRevisions,
  },
  {
    id: "rv-marche",
    title: "冬のまちなかマルシェ",
    kind: "イベント",
    source: "opendata",
    importedAt: "2026-12-07T03:00:00+09:00",
    items: [
      { key: "title", label: "名称", current: null, incoming: "冬のまちなかマルシェ", source: "opendata", evidence: "冬のまちなかマルシェ", evidenceUrl: "https://example.com/opendata/events.csv", evidenceFound: true, required: true },
      { key: "venue", label: "会場", current: null, incoming: null, source: "opendata", evidence: null, required: true },
    ],
    revisions: [
      { id: "m-1", at: "2026-12-07T03:00:00+09:00", actor: "opendata", reason: "新しいイベントとして取り込み", changes: [{ field: "名称", before: null, after: "冬のまちなかマルシェ" }] },
    ],
  },
  {
    id: "rv-library",
    title: "みなみ市立図書館",
    kind: "施設",
    source: "auto",
    importedAt: "2026-12-06T03:00:00+09:00",
    items: [
      { key: "hours", label: "開館時間", current: "9:30〜19:00（月曜休館）", incoming: "9:30〜19:00（月曜休館）", source: "auto", evidence: "開館時間 9:30〜19:00 休館日 月曜日", evidenceUrl: "https://example.com/library", evidenceFound: true },
      { key: "wifi", label: "Wi-Fi", current: "不明", incoming: "ある", source: "ai", evidence: "館内では無料Wi-Fiをご利用いただけます。", evidenceUrl: "https://example.com/library", evidenceFound: true },
    ],
    revisions: [
      { id: "l-1", at: "2026-12-06T03:00:00+09:00", actor: "auto", reason: "公式サイトの定期巡回", changes: [{ field: "Wi-Fi", before: "不明", after: "ある" }] },
    ],
  },
  {
    id: "rv-workshop",
    title: "しめ縄づくりワークショップ",
    kind: "イベント",
    source: "ai",
    importedAt: "2026-12-04T03:00:00+09:00",
    items: [
      { key: "fee", label: "料金", current: "有料（金額不明）", incoming: "有料 ￥1,500", source: "ai", evidence: "材料費として1,500円をいただきます。", evidenceUrl: "https://example.com/events/shimenawa", evidenceFound: true },
    ],
    revisions: [],
  },
];

export function findReviewEntry(id: string): ReviewEntry | undefined {
  return reviewEntries.find((e) => e.id === id);
}

export function attentionCount(entry: ReviewEntry): number {
  return entry.items.filter((item) => reviewFlags(item).some((flag) => flag !== "changed")).length;
}

export const REVIEW_SORT_KEYS = ["importedAt", "title", "attention"] as const;
export type ReviewSortKey = (typeof REVIEW_SORT_KEYS)[number];

export function readSort<K extends string>(
  params: URLSearchParams,
  keys: readonly K[],
  fallback: { key: K; direction: SortDirection },
): { key: K; direction: SortDirection } {
  const key = params.get("sort");
  const dir = params.get("dir");
  return {
    key: keys.includes(key as K) ? (key as K) : fallback.key,
    direction: dir === "asc" || dir === "desc" ? dir : fallback.direction,
  };
}

export function sortedReviewEntries(params: URLSearchParams): {
  rows: ReviewEntry[];
  sort: { key: ReviewSortKey; direction: SortDirection };
} {
  const sort = readSort(params, REVIEW_SORT_KEYS, { key: "importedAt", direction: "desc" });
  const value = (e: ReviewEntry): string | number =>
    sort.key === "title" ? e.title : sort.key === "attention" ? attentionCount(e) : e.importedAt;
  const rows = [...reviewEntries].sort((a, b) => {
    const va = value(a);
    const vb = value(b);
    const order = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), "ja");
    return sort.direction === "asc" ? order : -order;
  });
  return { rows, sort };
}

export interface AdminPlace {
  id: string;
  name: string;
  category: string;
  municipality: string;
  address: string | null;
  hoursSummary: string | null;
  officialUrl: string | null;
  updatedAt: string;
  sources: Partial<Record<"name" | "category" | "municipality" | "address" | "hoursSummary" | "officialUrl", Provenance>>;
  amenities: Record<PlaceAmenityKey, AmenityAvailability | null>;
  amenitySources: Partial<Record<PlaceAmenityKey, Provenance>>;
}

const allUnknown = Object.fromEntries(PLACE_AMENITIES.map((key) => [key, null])) as Record<PlaceAmenityKey, null>;

export const adminPlaces: AdminPlace[] = [
  {
    id: "pl-library",
    name: "みなみ市立図書館",
    category: "facility",
    municipality: "minami",
    address: "みなみ市中央3-10",
    hoursSummary: "9:30〜19:00（月曜休館）",
    officialUrl: "https://example.com/library",
    updatedAt: "2026-12-06T03:00:00+09:00",
    sources: { name: "opendata", category: "human", municipality: "opendata", address: "opendata", hoursSummary: "auto", officialUrl: "human" },
    amenities: { ...allUnknown, wifi: "yes", power: "yes", parking: "no", privateRoom: "no", free: "yes" },
    amenitySources: { wifi: "ai", power: "human", parking: "human", privateRoom: "human", free: "opendata" },
  },
  {
    id: "pl-plaza",
    name: "駅前ひろば",
    category: "spot",
    municipality: "minami",
    address: "みなみ市中央1丁目",
    hoursSummary: "終日開放",
    officialUrl: null,
    updatedAt: "2026-11-28T10:00:00+09:00",
    sources: { name: "human", category: "human", municipality: "human", address: "opendata", hoursSummary: "human" },
    amenities: { ...allUnknown, parking: "no", food: "yes", free: "yes" },
    amenitySources: { parking: "human", food: "ai", free: "human" },
  },
  {
    id: "pl-cowork",
    name: "まちなかコワーキング いとま",
    category: "workspace",
    municipality: "kita",
    address: null,
    hoursSummary: null,
    officialUrl: "https://example.com/itoma",
    updatedAt: "2026-12-02T03:00:00+09:00",
    sources: { name: "ai", category: "ai", municipality: "ai", officialUrl: "ai" },
    amenities: { ...allUnknown, wifi: "yes", power: "yes" },
    amenitySources: { wifi: "ai", power: "ai" },
  },
];

export const PLACE_CATEGORY_OPTIONS = [
  { value: "facility", label: "公共施設" },
  { value: "spot", label: "公園・スポット" },
  { value: "workspace", label: "作業場所" },
];

export const MUNICIPALITY_OPTIONS = [
  { value: "minami", label: "みなみ市" },
  { value: "kita", label: "きた町" },
];

export function optionLabel(options: readonly { value: string; label: string }[], value: string | null): string {
  return options.find((o) => o.value === value)?.label ?? "不明";
}

export function findAdminPlace(id: string): AdminPlace | undefined {
  return adminPlaces.find((p) => p.id === id);
}

export const PLACE_SORT_KEYS = ["name", "updatedAt"] as const;

export function sortedAdminPlaces(params: URLSearchParams) {
  const sort = readSort(params, PLACE_SORT_KEYS, { key: "updatedAt", direction: "desc" });
  const rows = [...adminPlaces].sort((a, b) => {
    const order = sort.key === "name" ? a.name.localeCompare(b.name, "ja") : a.updatedAt.localeCompare(b.updatedAt);
    return sort.direction === "asc" ? order : -order;
  });
  return { rows, sort };
}

export interface PlaceFormResult {
  submitted: boolean;
  values: {
    name: string;
    category: string;
    municipality: string;
    address: string;
    hoursSummary: string;
    officialUrl: string;
  };
  amenities: Record<PlaceAmenityKey, AmenityAvailability | null>;
  errors: Partial<Record<"name" | "officialUrl", string>>;
}

const AVAILABILITY = new Set<string>(["yes", "no", "unknown"]);

export function readPlaceForm(place: AdminPlace, params: URLSearchParams): PlaceFormResult {
  const submitted = params.get("saved") === "1";
  const field = (name: keyof PlaceFormResult["values"], fallback: string | null) =>
    submitted ? (params.get(name) ?? "").trim() : (fallback ?? "");
  const values = {
    name: field("name", place.name),
    category: field("category", place.category),
    municipality: field("municipality", place.municipality),
    address: field("address", place.address),
    hoursSummary: field("hoursSummary", place.hoursSummary),
    officialUrl: field("officialUrl", place.officialUrl),
  };
  const amenities = Object.fromEntries(
    PLACE_AMENITIES.map((key) => {
      if (!submitted) return [key, place.amenities[key]];
      const value = params.get(`amenity-${key}`);
      return [key, value && AVAILABILITY.has(value) ? (value as AmenityAvailability) : null];
    }),
  ) as Record<PlaceAmenityKey, AmenityAvailability | null>;
  const errors: PlaceFormResult["errors"] = {};
  if (submitted && !values.name) errors.name = "名称を入力してください";
  if (submitted && values.officialUrl && !isHttpUrl(values.officialUrl)) {
    errors.officialUrl = "http:// か https:// で始まるURLを入力してください";
  }
  return { submitted, values, amenities, errors };
}

export const allRevisions: Array<Revision & { target: string }> = reviewEntries.flatMap((entry) =>
  entry.revisions.map((revision) => ({ ...revision, target: entry.title })),
);
