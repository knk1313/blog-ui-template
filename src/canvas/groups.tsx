/** Canvas groups: which examples appear and with which sample data. */
import type { ReactNode } from "react";
import {
  ARTICLE_CARD_LAYOUTS,
  AVATAR_SIZES,
  ArticleCard,
  AuthorByline,
  Avatar,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  BYLINE_SIZES,
  BookmarkIcon,
  Button,
  DIALOG_SIZES,
  ExternalIcon,
  FlagIcon,
  ICON_BUTTON_SIZES,
  ICON_BUTTON_VARIANTS,
  IconButton,
  LIKE_BUTTON_SIZES,
  LikeButton,
  LinkIcon,
  MENU_PLACEMENTS,
  Menu,
  PenIcon,
  SEARCH_FIELD_SIZES,
  SearchField,
  ShareIcon,
  TABS_VARIANTS,
  TAG_SIZES,
  TAG_VARIANTS,
  Tabs,
  Tag,
  TrashIcon,
} from "../components";
import { DialogDemo, TagToggleDemo } from "./demos";
import {
  PUBLISHED_AT,
  articleMenuItems,
  articles,
  authors,
  feedTabs,
  feedTabsWithCounts,
  feedTabsWithPanels,
  longDialogText,
  manyTabs,
} from "./fixtures";
import type { CanvasComparison, CanvasGroup, CanvasSlot } from "./types";

/** A row that changes only `prop` across `values`. Labels are the values. */
function compare<T extends string>(
  id: string,
  title: string,
  prop: string,
  values: readonly T[],
  render: (value: T) => ReactNode,
  minSlotWidth?: number,
): CanvasComparison {
  return {
    id,
    title,
    prop,
    minSlotWidth,
    slots: values.map((value): CanvasSlot => ({ label: value, render: () => render(value) })),
  };
}

/** A row of hand-picked states or content examples. */
function examples(id: string, title: string, slots: CanvasSlot[], minSlotWidth?: number): CanvasComparison {
  return { id, title, slots, minSlotWidth };
}

const menuItems = articleMenuItems({
  link: <LinkIcon size={16} />,
  bookmark: <BookmarkIcon size={16} />,
  open: <ExternalIcon size={16} />,
  flag: <FlagIcon size={16} />,
  trash: <TrashIcon size={16} />,
});

const BUTTON_TEXT = "続ける";
const TAG_TEXT = "デザイン";
const LIKES = 128;
const SEARCH_LABEL = "記事を検索";
const SEARCH_PLACEHOLDER = "キーワードで検索";

export const GROUPS: readonly CanvasGroup[] = [
  {
    id: "button",
    title: "Button",
    comparisons: [
      compare("variant", "スタイル（variant）", "variant", BUTTON_VARIANTS, (variant) => (
        <Button variant={variant}>{BUTTON_TEXT}</Button>
      )),
      compare("size", "サイズ（size）", "size", BUTTON_SIZES, (size) => <Button size={size}>{BUTTON_TEXT}</Button>),
      examples("state", "状態", [
        { label: "default", render: () => <Button>{BUTTON_TEXT}</Button> },
        { label: "disabled", render: () => <Button disabled>{BUTTON_TEXT}</Button> },
        { label: "loading", render: () => <Button loading>{BUTTON_TEXT}</Button> },
      ]),
      examples("icon", "アイコンの位置", [
        { label: "なし", render: () => <Button>{BUTTON_TEXT}</Button> },
        { label: "iconStart", render: () => <Button iconStart={<PenIcon size={16} />}>{BUTTON_TEXT}</Button> },
        { label: "iconEnd", render: () => <Button iconEnd={<PenIcon size={16} />}>{BUTTON_TEXT}</Button> },
      ]),
    ],
  },
  {
    id: "icon-button",
    title: "IconButton",
    comparisons: [
      compare("variant", "スタイル（variant）", "variant", ICON_BUTTON_VARIANTS, (variant) => (
        <IconButton variant={variant} label="シェア" icon={<ShareIcon />} />
      )),
      compare("size", "サイズ（size）", "size", ICON_BUTTON_SIZES, (size) => (
        <IconButton size={size} label="シェア" icon={<ShareIcon />} />
      )),
      examples("state", "状態", [
        { label: "default", render: () => <IconButton label="シェア" icon={<ShareIcon />} /> },
        { label: "disabled", render: () => <IconButton label="シェア" icon={<ShareIcon />} disabled /> },
      ]),
    ],
  },
  {
    id: "tag",
    title: "Tag",
    comparisons: [
      compare("variant", "スタイル（variant）", "variant", TAG_VARIANTS, (variant) => (
        <Tag label={TAG_TEXT} variant={variant} />
      )),
      compare("size", "サイズ（size）", "size", TAG_SIZES, (size) => <Tag label={TAG_TEXT} size={size} />),
      examples("element", "要素の種類", [
        { label: "表示のみ", render: () => <Tag label={TAG_TEXT} /> },
        { label: "href（記事カードへ移動）", render: () => <Tag label={TAG_TEXT} href="#group-article-card" /> },
        { label: "onClick（切り替え）", render: () => <TagToggleDemo label={TAG_TEXT} initial={false} /> },
      ]),
      examples("selected", "切り替えの状態", [
        { label: "selected=false", render: () => <TagToggleDemo label={TAG_TEXT} initial={false} /> },
        { label: "selected=true", render: () => <TagToggleDemo label={TAG_TEXT} initial /> },
      ]),
    ],
  },
  {
    id: "avatar",
    title: "Avatar",
    comparisons: [
      compare("size", "サイズ（size）", "size", AVATAR_SIZES, (size) => (
        <Avatar size={size} name={authors.withAvatar.name} src={authors.withAvatar.avatar} />
      )),
      examples("content", "中身", [
        {
          label: "画像",
          render: () => <Avatar name={authors.withAvatar.name} src={authors.withAvatar.avatar} />,
        },
        { label: "頭文字（画像なし）", render: () => <Avatar name={authors.withAvatar.name} /> },
      ]),
    ],
  },
  {
    id: "like-button",
    title: "LikeButton",
    comparisons: [
      compare("size", "サイズ（size）", "size", LIKE_BUTTON_SIZES, (size) => <LikeButton size={size} count={LIKES} />),
      examples("state", "状態", [
        { label: "未いいね", render: () => <LikeButton count={LIKES} /> },
        { label: "いいね済み", render: () => <LikeButton count={LIKES} defaultLiked /> },
        { label: "disabled", render: () => <LikeButton count={LIKES} disabled /> },
      ]),
      examples("count", "件数の桁", [
        { label: "0", render: () => <LikeButton count={0} /> },
        { label: "128", render: () => <LikeButton count={128} /> },
        { label: "12,480", render: () => <LikeButton count={12480} /> },
      ]),
    ],
  },
  {
    id: "author-byline",
    title: "AuthorByline",
    comparisons: [
      compare(
        "size",
        "サイズ（size）",
        "size",
        BYLINE_SIZES,
        (size) => <AuthorByline size={size} author={authors.withAvatar} date={PUBLISHED_AT} />,
        240,
      ),
      examples(
        "content",
        "中身",
        [
          { label: "日付なし", render: () => <AuthorByline author={authors.withAvatar} /> },
          {
            label: "名前がリンク（Avatar へ移動）",
            render: () => <AuthorByline author={authors.withLink} date={PUBLISHED_AT} />,
          },
          { label: "画像なし", render: () => <AuthorByline author={authors.initialOnly} date={PUBLISHED_AT} /> },
          {
            label: "action あり",
            render: () => (
              <div style={{ width: "100%" }}>
                <AuthorByline
                  author={authors.withAvatar}
                  date={PUBLISHED_AT}
                  action={
                    <Button variant="secondary" size="sm">
                      フォロー
                    </Button>
                  }
                />
              </div>
            ),
          },
        ],
        240,
      ),
    ],
  },
  {
    id: "search-field",
    title: "SearchField",
    comparisons: [
      compare(
        "size",
        "サイズ（size）",
        "size",
        SEARCH_FIELD_SIZES,
        (size) => <SearchField size={size} label={SEARCH_LABEL} placeholder={SEARCH_PLACEHOLDER} />,
        280,
      ),
      examples(
        "state",
        "状態",
        [
          { label: "空", render: () => <SearchField label={SEARCH_LABEL} placeholder={SEARCH_PLACEHOLDER} /> },
          {
            label: "入力済み",
            render: () => <SearchField label={SEARCH_LABEL} placeholder={SEARCH_PLACEHOLDER} defaultValue="家庭菜園" />,
          },
          {
            label: "disabled",
            render: () => <SearchField label={SEARCH_LABEL} placeholder={SEARCH_PLACEHOLDER} disabled />,
          },
        ],
        240,
      ),
    ],
  },
  {
    id: "article-card",
    title: "ArticleCard",
    comparisons: [
      compare(
        "layout",
        "レイアウト（layout）",
        "layout",
        ARTICLE_CARD_LAYOUTS,
        (layout) => <ArticleCard layout={layout} article={articles.base} />,
        400,
      ),
      examples(
        "content",
        "中身（layout=vertical）",
        [
          { label: "サムネイルなし", render: () => <ArticleCard article={articles.noThumbnail} /> },
          { label: "有料", render: () => <ArticleCard article={articles.paid} /> },
          { label: "長いタイトル", render: () => <ArticleCard article={articles.longTitle} /> },
          { label: "抜粋なし", render: () => <ArticleCard article={articles.noExcerpt} /> },
        ],
        260,
      ),
      examples(
        "state",
        "状態と組み合わせ（layout=vertical）",
        [
          { label: "未いいね", render: () => <ArticleCard article={articles.base} /> },
          { label: "いいね済み", render: () => <ArticleCard article={articles.base} defaultLiked /> },
          {
            label: "actions に Menu",
            render: () => (
              <ArticleCard article={articles.base} actions={<Menu label="記事のメニュー" items={menuItems} />} />
            ),
          },
        ],
        260,
      ),
    ],
  },
  {
    id: "tabs",
    title: "Tabs",
    comparisons: [
      compare(
        "variant",
        "スタイル（variant）",
        "variant",
        TABS_VARIANTS,
        (variant) => <Tabs variant={variant} label="フィード" items={feedTabs} />,
        400,
      ),
      examples(
        "content",
        "中身（variant=underline）",
        [
          { label: "件数つき", render: () => <Tabs label="プロフィール" items={feedTabsWithCounts} /> },
          { label: "パネルつき", render: () => <Tabs label="プロフィール" items={feedTabsWithPanels} /> },
          { label: "多い（横スクロール）", render: () => <Tabs label="トピック" items={manyTabs} /> },
        ],
        260,
      ),
    ],
  },
  {
    id: "menu",
    title: "Menu",
    comparisons: [
      compare("placement", "表示位置（placement）", "placement", MENU_PLACEMENTS, (placement) => (
        <Menu label="記事のメニュー" placement={placement} items={menuItems} />
      )),
    ],
  },
  {
    id: "dialog",
    title: "Dialog",
    comparisons: [
      compare("size", "サイズ（size）", "size", DIALOG_SIZES, (size) => (
        <DialogDemo size={size} title="記事をシェア">
          この記事のリンクを共有できます。
        </DialogDemo>
      )),
      examples("content", "中身（size=md）", [
        {
          label: "説明とフッター",
          render: () => (
            <DialogDemo title="記事をシェア" description="共有先を選んでください。" withFooter>
              この記事のリンクを共有できます。
            </DialogDemo>
          ),
        },
        {
          label: "長い本文（スクロール）",
          render: () => (
            <DialogDemo title="引用のルール" withFooter>
              {longDialogText.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </DialogDemo>
          ),
        },
      ]),
    ],
  },
];
