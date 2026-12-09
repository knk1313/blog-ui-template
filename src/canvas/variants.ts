/**
 * Variant list: every named variant the components export, by canvas group
 * and prop. variants.test.ts checks that the canvas shows each of them.
 */
import {
  ARTICLE_CARD_LAYOUTS,
  AVATAR_SIZES,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  BYLINE_SIZES,
  DIALOG_SIZES,
  ICON_BUTTON_SIZES,
  ICON_BUTTON_VARIANTS,
  LIKE_BUTTON_SIZES,
  MENU_PLACEMENTS,
  SEARCH_FIELD_SIZES,
  TABS_VARIANTS,
  TAG_SIZES,
  TAG_VARIANTS,
} from "../components";

export const VARIANTS: Record<string, Record<string, readonly string[]>> = {
  button: { variant: BUTTON_VARIANTS, size: BUTTON_SIZES },
  "icon-button": { variant: ICON_BUTTON_VARIANTS, size: ICON_BUTTON_SIZES },
  tag: { variant: TAG_VARIANTS, size: TAG_SIZES },
  avatar: { size: AVATAR_SIZES },
  "like-button": { size: LIKE_BUTTON_SIZES },
  "author-byline": { size: BYLINE_SIZES },
  "search-field": { size: SEARCH_FIELD_SIZES },
  "article-card": { layout: ARTICLE_CARD_LAYOUTS },
  tabs: { variant: TABS_VARIANTS },
  menu: { placement: MENU_PLACEMENTS },
  dialog: { size: DIALOG_SIZES },
};

/** Left out on purpose, with the reason. */
export const OMITTED: ReadonlyArray<{ group: string; what: string; why: string }> = [
  {
    group: "*",
    what: "スタイル×サイズ×状態のすべての組み合わせ",
    why: "1 行で 1 つの prop だけを変える方針のため。組み合わせは各 prop の行から読み取れる。",
  },
  {
    group: "avatar",
    what: "画像の読み込み失敗",
    why: "見た目は「頭文字（画像なし）」と同じで、存在しない URL を読むとコンソールに 404 が出るため。",
  },
  {
    group: "tabs / like-button",
    what: "制御モード（value / liked を親が持つ）",
    why: "見た目は非制御モードと同じため。",
  },
  {
    group: "article-card",
    what: "headingLevel（2 / 3 / 4）",
    why: "見出しの階層だけが変わり、見た目は同じため。",
  },
  {
    group: "menu / dialog",
    what: "container（ポータル先の変更）",
    why: "既定の document.body で位置とフォーカスが正しく動くため、別の入れ物は不要。",
  },
  {
    group: "menu",
    what: "画面端での自動反転",
    why: "トリガーの画面上の位置で決まるため固定の例にできない。キャンバスを動かしてトリガーを画面端に寄せると確認できる。",
  },
];
