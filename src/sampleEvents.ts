import { getEventStatus, valuesOf, type EventSummary, type FilterGroup, type PlaceSummary, type Source } from "./components";
import { endOfTokyoDay, parseInstant, startOfTokyoDay, type EventSchedule } from "./components/format";
import { eventPath, withBase } from "./routes";

export const EVENTS_PAGE_SIZE = 6;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface SampleEvent extends EventSummary {
  categoryId: string;
  listedAt: string;
  placeId?: string;
  summary?: string;
  officialUrl?: string | null;
  reservationUrl?: string | null;
  checkedAt: string | null;
}

export const EVENT_CATEGORIES = [
  { value: "nature", label: "自然・科学" },
  { value: "music", label: "音楽" },
  { value: "food", label: "食・マルシェ" },
  { value: "culture", label: "文化・学び" },
  { value: "sports", label: "スポーツ" },
] as const;

export const EVENT_SORTS = [
  { value: "date", label: "開催日が近い順" },
  { value: "new", label: "新着順" },
];

export const eventSources: Source[] = [
  {
    name: "みなみ市オープンデータ（イベント情報）",
    url: "https://example.com/opendata/events.csv",
    retrievedAt: "2026-12-08T03:00:00+09:00",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/deed.ja",
  },
  {
    name: "OpenStreetMap",
    url: "https://www.openstreetmap.org/",
    retrievedAt: "2026-11-20T03:00:00+09:00",
    license: "© OpenStreetMap contributors",
    licenseUrl: "https://www.openstreetmap.org/copyright",
  },
];

export const samplePlaces: Record<string, PlaceSummary> = {
  observatory: {
    id: "observatory",
    name: "みなみ市民天文台",
    href: withBase("/events"),
    category: "公共施設",
    municipality: "みなみ市",
    area: "星見台",
    address: "みなみ市星見台1-2-3",
    hoursSummary: "13:00〜21:00（月曜休館）",
    feeSummary: "入館無料、観察会は有料",
    amenities: [
      { key: "parking", value: "yes" },
      { key: "wifi", value: "no" },
      { key: "food", value: "unknown" },
    ],
  },
  plaza: {
    id: "plaza",
    name: "駅前ひろば",
    href: withBase("/events"),
    category: "公園・スポット",
    municipality: "みなみ市",
    area: "中央",
    address: "みなみ市中央1丁目",
    hoursSummary: "終日開放",
    feeSummary: "無料",
    amenities: [
      { key: "free", value: "yes" },
      { key: "parking", value: "no" },
      { key: "food", value: "yes" },
    ],
  },
  library: {
    id: "library",
    name: "みなみ市立図書館",
    href: withBase("/events"),
    category: "公共施設",
    municipality: "みなみ市",
    area: "中央",
    address: "みなみ市中央3-10",
    hoursSummary: "9:30〜19:00（月曜休館）",
    feeSummary: "無料",
    amenities: [
      { key: "wifi", value: "yes" },
      { key: "power", value: "yes" },
      { key: "privateRoom", value: "no" },
      { key: "free", value: "yes" },
    ],
  },
};

function event(
  id: string,
  data: Omit<SampleEvent, "id" | "href" | "category" | "checkedAt"> & { checkedAt?: string | null },
): SampleEvent {
  const category = EVENT_CATEGORIES.find((c) => c.value === data.categoryId)?.label ?? null;
  return { id, href: eventPath(id), category, checkedAt: "2026-12-08T10:00:00+09:00", ...data };
}

export const sampleEvents: SampleEvent[] = [
  event("ev-star", {
    title: "冬の星空観察会 〜ふたご座流星群を見よう〜",
    schedule: { kind: "timed", start: "2026-12-12T18:00:00+09:00", end: "2026-12-12T20:00:00+09:00" },
    venue: "みなみ市民天文台",
    placeId: "observatory",
    municipality: "みなみ市",
    categoryId: "nature",
    fee: { kind: "paid", amount: 500, note: "中学生以下無料" },
    audiences: ["小学生以上", "親子"],
    listedAt: "2026-11-20",
    summary: "ふたご座流星群が見ごろを迎える夜に、天文台の望遠鏡で冬の星座と流星を観察します。",
    officialUrl: "https://example.com/events/star",
    reservationUrl: "https://example.com/events/star/apply",
  }),
  event("ev-illumination", {
    title: "駅前ひろば ウィンターイルミネーション",
    schedule: { kind: "period", start: "2026-12-01", end: "2026-12-25" },
    venue: "駅前ひろば",
    placeId: "plaza",
    municipality: "みなみ市",
    categoryId: "culture",
    fee: { kind: "free" },
    audiences: ["どなたでも"],
    listedAt: "2026-11-15",
    summary: "毎日17時から22時まで、ひろばの木々を約5万球の電球で彩ります。",
    officialUrl: "https://example.com/events/illumination",
  }),
  event("ev-lecture", {
    title: "朝の歴史講座「みなみ市の宿場町」",
    schedule: { kind: "timed", start: "2026-12-09T10:00:00+09:00", end: "2026-12-09T11:30:00+09:00" },
    venue: "みなみ市立図書館 視聴覚室",
    placeId: "library",
    municipality: "みなみ市",
    categoryId: "culture",
    fee: { kind: "free" },
    audiences: ["大人"],
    listedAt: "2026-11-25",
  }),
  event("ev-library", {
    title: "おはなし会 冬のえほん",
    schedule: { kind: "timed", start: "2026-12-09T15:00:00+09:00", end: "2026-12-09T15:30:00+09:00" },
    venue: "みなみ市立図書館 こどもの部屋",
    placeId: "library",
    municipality: "みなみ市",
    categoryId: "culture",
    fee: { kind: "free" },
    audiences: ["未就学児", "親子"],
    listedAt: "2026-12-01",
    reservationUrl: "https://example.com/events/ehon/apply",
  }),
  event("ev-workshop", {
    title: "しめ縄づくりワークショップ",
    schedule: { kind: "period", start: "2026-12-10", end: "2026-12-12" },
    venue: "みなみ市民交流センター",
    municipality: "みなみ市",
    categoryId: "culture",
    fee: { kind: "paid", amount: null },
    audiences: ["小学生以上"],
    listedAt: "2026-12-03",
  }),
  event("ev-marche", {
    title: "冬のまちなかマルシェ",
    schedule: { kind: "allDay", date: "2026-12-13" },
    venue: "駅前ひろば",
    placeId: "plaza",
    municipality: "みなみ市",
    categoryId: "food",
    fee: { kind: "free" },
    audiences: ["どなたでも"],
    listedAt: "2026-12-05",
  }),
  event("ev-cancelled", {
    title: "クリスマス弦楽四重奏コンサート",
    schedule: { kind: "timed", start: "2026-12-14T14:00:00+09:00", end: "2026-12-14T15:30:00+09:00" },
    venue: "みなみ市民ホール",
    municipality: "みなみ市",
    categoryId: "music",
    fee: { kind: "paid", amount: 1500 },
    audiences: ["小学生以上"],
    status: "cancelled",
    listedAt: "2026-11-10",
  }),
  event("ev-resched", {
    title: "干潟の生きもの観察会",
    schedule: { kind: "timed", start: "2026-12-19T09:00:00+09:00", end: "2026-12-19T12:00:00+09:00" },
    venue: "きた浜干潟",
    municipality: "きた町",
    categoryId: "nature",
    fee: { kind: "free" },
    audiences: ["親子"],
    status: "rescheduled",
    listedAt: "2026-11-28",
  }),
  event("ev-concert", {
    title: "高校吹奏楽部 冬のミニコンサート",
    schedule: { kind: "timed", start: "2026-12-20T14:00:00+09:00", end: "2026-12-20T16:00:00+09:00" },
    venue: "みなみ市民ホール",
    municipality: "みなみ市",
    categoryId: "music",
    fee: { kind: "paid", amount: 1000, note: "高校生以下無料" },
    audiences: ["どなたでも"],
    listedAt: "2026-12-02",
  }),
  event("ev-futsal", {
    title: "親子フットサル教室",
    schedule: { kind: "timed", start: "2026-12-23T10:00:00+09:00", end: "2026-12-23T12:00:00+09:00" },
    venue: "みなみ市総合体育館",
    municipality: "みなみ市",
    categoryId: "sports",
    fee: { kind: "paid", amount: 300 },
    audiences: ["小学生", "親子"],
    listedAt: "2026-12-06",
  }),
  event("ev-mochi", {
    title: "年末もちつき大会",
    schedule: { kind: "allDay", date: "2026-12-27" },
    venue: null,
    municipality: "きた町",
    categoryId: "food",
    fee: null,
    audiences: [],
    listedAt: "2026-12-07",
    checkedAt: "2026-08-01T10:00:00+09:00",
  }),
  event("ev-newyear", {
    title: "新春 たこあげ大会",
    schedule: { kind: "allDay", date: "2027-01-03" },
    venue: "河川敷グラウンド",
    municipality: "きた町",
    categoryId: "sports",
    fee: { kind: "free" },
    audiences: ["どなたでも"],
    listedAt: "2026-12-08",
  }),
  event("ev-run", {
    title: "みなみ市 市民ロードレース",
    schedule: { kind: "allDay", date: "2026-12-06" },
    venue: "みなみ市総合運動公園",
    municipality: "みなみ市",
    categoryId: "sports",
    fee: { kind: "paid", amount: 2000 },
    audiences: ["中学生以上"],
    listedAt: "2026-10-01",
  }),
  event("ev-unknown", {
    title: "日程調整中の地域交流会",
    schedule: null,
    venue: null,
    municipality: null,
    categoryId: "culture",
    fee: null,
    audiences: [],
    listedAt: "2026-12-04",
    checkedAt: null,
  }),
];

export function findEvent(id: string): SampleEvent | undefined {
  return sampleEvents.find((e) => e.id === id);
}

export function eventFilterGroups(categoryCounts: Record<string, number>): FilterGroup[] {
  return [
    {
      type: "datePreset",
      name: "date",
      label: "日にち",
      anyLabel: "いつでも",
      options: [
        { value: "today", label: "今日" },
        { value: "weekend", label: "今週末" },
        { value: "month", label: "今月" },
      ],
    },
    {
      type: "checkbox",
      name: "category",
      label: "カテゴリ",
      options: EVENT_CATEGORIES.map((c) => ({ ...c, count: categoryCounts[c.value] ?? 0 })),
    },
    {
      type: "radio",
      name: "fee",
      label: "料金",
      options: [
        { value: "free", label: "無料" },
        { value: "paid", label: "有料" },
      ],
    },
  ];
}

function range(schedule: EventSchedule | null): { start: number; end: number } | null {
  if (!schedule) return null;
  if (schedule.kind === "allDay") {
    const d = parseInstant(schedule.date);
    return d ? { start: startOfTokyoDay(d).getTime(), end: endOfTokyoDay(d).getTime() } : null;
  }
  const start = parseInstant(schedule.start);
  if (!start) return null;
  const endIso = schedule.end ?? null;
  const end = endIso ? parseInstant(endIso) : null;
  if (schedule.kind === "period") return end ? { start: startOfTokyoDay(start).getTime(), end: endOfTokyoDay(end).getTime() } : null;
  return { start: start.getTime(), end: (end ?? endOfTokyoDay(start)).getTime() };
}

const JST_MS = 9 * 60 * 60 * 1000;

function presetRange(preset: string, now: Date): { start: number; end: number } | null {
  const jst = new Date(now.getTime() + JST_MS);
  const year = jst.getUTCFullYear();
  const month = jst.getUTCMonth();
  const today = Date.UTC(year, month, jst.getUTCDate()) - JST_MS;
  if (preset === "today") return { start: today, end: today + DAY_MS };
  if (preset === "weekend") {
    const weekday = jst.getUTCDay();
    const saturday = weekday === 0 ? today - DAY_MS : today + (6 - weekday) * DAY_MS;
    return { start: saturday, end: saturday + 2 * DAY_MS };
  }
  if (preset === "month") return { start: Date.UTC(year, month, 1) - JST_MS, end: Date.UTC(year, month + 1, 1) - JST_MS };
  return null;
}

function byStart(a: SampleEvent, b: SampleEvent): number {
  const ra = range(a.schedule)?.start ?? Infinity;
  const rb = range(b.schedule)?.start ?? Infinity;
  return ra === rb ? a.id.localeCompare(b.id) : ra - rb;
}

function byListing(a: SampleEvent, b: SampleEvent): number {
  return b.listedAt.localeCompare(a.listedAt) || a.id.localeCompare(b.id);
}

export interface EventsQueryResult {
  items: SampleEvent[];
  total: number;
  page: number;
  totalPages: number;
  categoryCounts: Record<string, number>;
}

export function eventsQuery(params: URLSearchParams, now: string): EventsQueryResult {
  const values = Object.fromEntries([...new Set(params.keys())].map((k) => [k, params.getAll(k)]));
  const offered = new Set<string>(EVENT_CATEGORIES.map((c) => c.value));
  const categories = valuesOf(values, "category").filter((c) => offered.has(c));
  const fee = params.get("fee") ?? "";
  const at = parseInstant(now) ?? new Date(0);
  const span = presetRange(params.get("date") ?? "", at);

  const matchesOthers = (e: SampleEvent) => {
    if (fee === "free" && e.fee?.kind !== "free") return false;
    if (fee === "paid" && e.fee?.kind !== "paid") return false;
    if (span) {
      const r = range(e.schedule);
      if (!r || r.end <= span.start || r.start >= span.end) return false;
    }
    return true;
  };
  const others = sampleEvents.filter(matchesOthers);
  const categoryCounts: Record<string, number> = {};
  for (const e of others) categoryCounts[e.categoryId] = (categoryCounts[e.categoryId] ?? 0) + 1;
  const matched = others.filter((e) => categories.length === 0 || categories.includes(e.categoryId));

  const sorted = params.get("sort") === "new" ? [...matched].sort(byListing) : [...matched].sort(byStart);

  const totalPages = Math.max(1, Math.ceil(sorted.length / EVENTS_PAGE_SIZE));
  const requested = Number.parseInt(params.get("page") ?? "1", 10);
  const page = Number.isFinite(requested) ? Math.min(Math.max(requested, 1), totalPages) : 1;
  return {
    items: sorted.slice((page - 1) * EVENTS_PAGE_SIZE, page * EVENTS_PAGE_SIZE),
    total: sorted.length,
    page,
    totalPages,
    categoryCounts,
  };
}

export function homeEvents(now: string): SampleEvent[] {
  return [...sampleEvents]
    .sort(byStart)
    .filter((e) => ["upcoming", "ongoing"].includes(getEventStatus(e, now)))
    .slice(0, 4);
}
