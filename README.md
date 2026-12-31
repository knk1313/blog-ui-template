# Blog UI Template

ブログの画面を組むためのReactの部品集である。部品の見た目と状態の違いは、`/canvas`のキャンバスで一覧できる。

パッケージとしては配布していない。このリポジトリを複製し、テンプレートとして手を加えて使う。

地域情報サイト（`tsukuba-info-index`と`yokohama-kawasaki-info-index`）の部品も、ここが持ち主である。`main`に入れた部品は、両サイトの取り込みのワークフローが6時間ごとにコピーする。コピーする範囲と、部品を直すときの決まりは[docs/area-parts.md](docs/area-parts.md)に書く。

公開中の見本は<https://knk1313.github.io/blog-ui-template/>で開ける。部品の一覧は<https://knk1313.github.io/blog-ui-template/canvas>、イベントの一覧は<https://knk1313.github.io/blog-ui-template/events>、ブログの管理画面のデモは<https://knk1313.github.io/blog-ui-template/settings>にある。

![部品で組んだホーム画面。記事のカードと地域のイベントのカードが並ぶ](docs/images/home.png)

## 始め方

Node.js 26.13.1で動作を確かめた。依存を入れて開発サーバーを起動する。

```bash
npm install
npm run dev
```

表示されたURL（既定は`http://localhost:5173/`）を開くと、部品で組んだホーム画面が出る。記事カードを押すと、見本の記事ページ（`/n/<記事のID>`）に移る。ホーム画面の「地域のイベント」や上部の「イベント」からは、見本のイベントの一覧（`/events`）と詳細（`/events/<イベントのID>`）に移る。一覧の絞り込み、並び替え、ページ送りは、URLのクエリで動く。上部の「管理画面」からは、ブログの管理画面のデモ（`/settings`）に移る。ホーム画面と同じ記事を、一覧、編集、AIの提案の確認、変更の履歴の画面で扱う。デモのフォームは、静的なファイルとして公開しても試せるよう、GETで同じ画面に戻して結果を出す。部品の一覧は`http://localhost:5173/canvas`で開く。

テストとビルドのコマンドは[AGENTS.md](AGENTS.md)の「Commands」にまとめてある。

## 部品を使う

部品は`src/components/index.ts`がまとめて書き出している。次の例は、`src/App.tsx`のような`src`直下のファイルで記事カードを1枚表示する。

```tsx
import { ArticleCard } from "./components";

<ArticleCard
  layout="horizontal"
  article={{
    id: "a1",
    title: "朝の30分で文章を書く習慣",
    href: "/n/a1",
    author: { name: "山田 ことり" },
    publishedAt: "2026-11-28T09:00:00+09:00",
    likes: 128,
  }}
/>;
```

| 部品 | 役割 |
| --- | --- |
| `Button`、`IconButton` | 操作のボタン。`IconButton`はアイコンだけのボタン |
| `Tag` | ハッシュタグ。リンク、切り替えボタン、表示だけの3通りで使う |
| `Avatar` | 書き手の画像。画像がないときは名前の頭文字を出す |
| `AuthorByline` | 書き手の名前と公開日 |
| `LikeButton` | いいねのボタンと件数 |
| `SearchField` | キーワード検索の入力欄 |
| `ArticleCard` | 記事のカード。縦長、横長、一覧向けの3つのレイアウトがある |
| `NavMenu` | サイトの上部のメニュー。広い画面ではリンクを横に並べ、狭い画面（既定は640px以下）ではハンバーガーメニューにまとめる。`<details>`で作るので、JavaScriptなしでも開閉できる |
| `Tabs` | 「おすすめ」「新着」のような記事の並びを切り替えるタブ |
| `Menu` | 記事の操作のメニュー。`document.body`に表示する |
| `Dialog` | モーダルのダイアログ。`document.body`に表示する。画面の中央か、下から出るシートかを選べる |
| `ArticleHeader` | 記事の冒頭。カバー画像、題名、著者と日付、リード文 |
| `Breadcrumb` | パンくずリスト。最後の項目を現在のページとして示す |
| `TableOfContents` | 番号付きの目次。項目が多いと折りたたむ |
| `Prose` | 本文の見出し、段落、箇条書、引用、表などの書式をまとめて当てる |
| `CodeBlock` | コードの表示。ラベル、コピーボタン、行番号がある |
| `LinkCard` | 外部ページへのリンクのカード。新しいタブで開く |
| `ArticleActions` | 記事のいいね、シェア、保存、メニューを並べた操作の列 |
| `AuthorProfileCard` | 書き手のプロフィールとフォローボタン |
| `StatusBadge` | 開催状況や情報の鮮度を示す小さなバッジ。中止のような注意の色は枠線で目立たせる |
| `EventCard` | イベントのカード。日時、場所、料金、対象者、開催状況を出す。一覧向けと詰めた表示の2つのレイアウトがある |
| `PlaceCard` | 公共施設、公園・スポット、作業場所のカード。設備は「ある」「ない」「不明」を文字と形で区別する |
| `EntityHeader` | イベントや施設の詳細ページの冒頭。パンくず、名称、状態、概要と、新しいタブで開く公式サイトと申込のボタン |
| `SourceAttribution` | 情報の出典、ライセンス、最終確認日時と鮮度。詳細ページ向けの欄と、カードに添える1行の2通り |
| `FilterPanel` | 一覧の絞り込み。`method="get"`のフォームなので、JavaScriptなしでも送信すると条件がURLのクエリになる。狭い画面（既定は640px以下）では下から出るシートにする |
| `SortSelect` | 一覧の並び替え。`method="get"`のフォームで、ほかのクエリパラメーターは隠しフィールドで保つ |
| `Pagination` | ページ送り。前へ、次へ、ページ番号のリンクを出し、番号が多いと省略記号でまとめる |
| `ProvenanceBadge` | 値の出どころ（AI、自動、オープンデータ、人、システム）を示す小さなバッジ。AIは点線の枠、人の確定は塗りつぶしで区別する |
| `Alert` | 処理の結果の知らせ。成功、注意、エラー、情報の4種類で、エラーと注意はすぐに読み上げる |
| `AdminNav` | 管理画面のメニュー。件数のバッジを出す。広い画面では左の縦の列、狭い画面（既定は640px以下）では`NavMenu`と同じハンバーガーメニューにまとめ、閉じたボタンの横に件数の合計を出す。横にスクロールする列は`horizontal`で選べる |
| `DataTable` | データの一覧の表。並び替えは見出しのリンクで行い、今の並び順を`aria-sort`で示す。狭い画面（既定は640px以下）では行をカードの形に積む |
| `FormField` | 入力欄の一式。ラベル、説明、エラー、必須の印と、1行の文字、複数行の文字、選択、日付、URLの入力欄。値の出どころも出せる |
| `TriStateField` | 設備などを「ある」「ない」「不明」から選ぶラジオボタン。3つは印と枠の形でも区別する |
| `ReviewComparison` | 確認待ちの比較。項目ごとに今の値と取り込んだ値、出どころ、根拠の文、元のページを並べ、変わった項目や根拠のない項目を目立たせる |
| `RevisionTimeline` | 変更の履歴を新しい順に縦に並べる。変えた主体（AI、自動、オープンデータ、人、システム）ごとに色とラベルを変える |

部品は1つにつき1つのファイル（例：`src/components/Tag.tsx`）にあり、`IconButton`だけは`Button.tsx`に同居している。`NavMenu`と`AdminNav`が共有するハンバーガーメニューの開閉は、書き出していない`NavDisclosure.tsx`にある。各ファイルは、スタイルとサイズの種類を`TAG_SIZES`のような配列で書き出している。キャンバスとテストは、この配列を使って種類の載せ漏れを見つける。

`layout="auto"`の`NavMenu`、`AdminNav`、`DataTable`、`FilterPanel`は、狭い画面の表示に切り替える幅を`breakpoint`で選べる（`AdminNav`、`DataTable`、`FilterPanel`は480、640、768、960、1024のどれか）。

各部品のファイルは、自分のCSSを読み込む。色と文字のCSS変数を決める`src/styles/tokens.css`だけは、`src/main.tsx`が1回読み込む。別の入口から部品を使うときも、`tokens.css`を1回読み込む。

### テーマ

色は`src/styles/tokens.css`のCSS変数で決まる。`<html>`の`data-theme`属性が`dark`ならダークテーマになり、それ以外ならライトテーマになる。ページはOSの設定にかかわらずライトテーマで開く。`src/theme.ts`の`setTheme`が、この属性を書き換える。

```ts
import { setTheme } from "./theme";

setTheme("dark");
```

`Menu`と`Dialog`は`document.body`に表示される。`data-theme`は`<html>`にあるので、これらにもテーマが同じように効く。

## キャンバスで部品を見る

`/canvas`では、部品1つにつき1つの枠（グループ）があり、グループは`src/canvas/layout.ts`の`COLUMNS`で決めた列に並ぶ。グループの中には、prop（部品に渡す引数）を1つだけ変えた例が並ぶ。例はそのまま操作でき、ボタンを押したり文字を入力したりできる。

| 操作 | 結果 |
| --- | --- |
| 空いている場所をドラッグする | 表示を動かす |
| ホイールを回す | 表示を動かす |
| Ctrlを押しながらホイールを回す、またはピンチする | 拡大と縮小 |
| 矢印キー（キャンバスにフォーカスがあるとき） | 表示を動かす |
| `+`と`-` | 拡大と縮小 |
| Shift+1 | 全体を表示する |
| Shift+0 | 位置を元に戻す |

右下のボタンでも、拡大、縮小、全体の表示、位置の初期化、テーマの切り替えができる。表示の位置と倍率はブラウザの`localStorage`に保存され、再読み込みしても残る。

例の中のリンクを押しても、フォームを送信しても、ページは移動しない。フォームは、送信の方法（GETかPOST）と送信先のURLを画面の左下に出す。`#group-<グループのID>`の形のリンクだけは、そのIDのグループへ表示を動かす。

### キャンバスに部品を足す

部品のファイルを`src/components`に作り、`src/components/index.ts`から書き出してあるものとする。

1. 部品のファイルで、種類の配列（例：`TAG_SIZES`）を書き出す
2. `src/canvas/groups.tsx`の`GROUPS`に、部品のグループを足す。グループの`id`がグループのIDになる
3. `src/canvas/variants.ts`の`VARIANTS`に、グループのIDと種類の配列を足す。載せない種類は、同じファイルの`OMITTED`に理由を添えて書く
4. `src/canvas/layout.ts`の`COLUMNS`にある列のどれかに、グループのIDを足す
5. `npm test`を実行する。書き出した種類が1つ残らずキャンバスに載っていない場合や、グループがどの列にもない場合は失敗する

## GitHub Pagesに公開する

`main`に入った変更は、`.github/workflows/deploy-pages.yml`がテストとビルドをしてからGitHub Pagesに公開する。最初の1回だけ、リポジトリの「Settings」→「Pages」で「Source」を「GitHub Actions」にする。PRでは、`.github/workflows/ci.yml`が同じテストとビルドだけをする。

公開先は`https://<ユーザー名>.github.io/<リポジトリ名>/`で、ビルド時に`--base`でこのパスを渡す。そのため、画面と画像のパスは`/`から直書きせず、`src/routes.ts`の`withBase`を通す。`/canvas`や`/n/<記事のID>`を直接開けるよう、`index.html`を`404.html`にも複製する。これらのページは、表示はされるがHTTPの状態が404になる。

## 技術スタック

| 用途 | 使うもの |
| --- | --- |
| 画面 | React 19 |
| 言語 | TypeScript 7 |
| 開発サーバーとビルド | Vite 8 |
| テスト | Vitest 5（Node.jsの上で動かし、DOMは使わない） |
| スタイル | 素のCSSとCSS変数 |
| 書体 | Noto Sans JP（`@fontsource/noto-sans-jp`の400と700を`main.tsx`が読み込み、ページと一緒に配る。かなと漢字が行の縦の中央に来るよう、`vite.config.ts`のプラグインで上下の寸法を上書きする） |

## ディレクトリ構成

```text
.
├── index.html            入口のHTML
├── public/
│   └── samples/          見本の画像（キャンバスとホーム画面で使う）
└── src/
    ├── main.tsx          URLに合わせて、出す画面を選ぶ。現在時刻もここで一度だけ読む
    ├── routes.ts         URLと画面の対応
    ├── pageTitle.ts      画面ごとのタブの名前。後ろに付くサイトの名前は、index.htmlの<title>から取る
    ├── App.tsx           部品で組んだホーム画面
    ├── ArticlePage.tsx   部品で組んだ記事ページ
    ├── hashTarget.ts     URLの#で指した見出しへ、画面を描いてから移る
    ├── SiteHeader.tsx    ホーム画面と記事ページに共通の上部
    ├── EventsPage.tsx    部品で組んだイベントの一覧ページ
    ├── EventPage.tsx     部品で組んだイベントの詳細ページ
    ├── sampleEvents.ts   見本のイベントと、URLのクエリから一覧を作る処理
    ├── AdminPage.tsx     部品で組んだブログの管理画面のデモ（/settings）
    ├── theme.ts          テーマの読み書き
    ├── styles/
    │   └── tokens.css    色、文字、角丸のCSS変数
    ├── components/       部品と、そのCSS
    ├── area/             地域情報サイトの部品（予定、地図、季節の絵、サイトの枠）と、そのCSS
    ├── platform/         リンクのように、サイトごとに中身の違うもの
    └── canvas/           部品の一覧を出すキャンバス
        ├── CanvasApp.tsx 画面と右下の操作ボタン
        ├── controller.ts ドラッグ、ホイール、タッチ、キーの操作
        ├── camera.ts     表示の位置と倍率の計算
        ├── gestures.ts   入力を操作に変える判断
        ├── storage.ts    表示の位置と倍率の保存
        ├── groups.tsx    グループと例の定義
        ├── fixtures.ts   例に使う見本のデータ
        ├── samples/      ホーム画面、記事ページ、管理画面のデモと共通の見本のデータ
        ├── area*.tsx     地域情報サイトの部品のグループ
        ├── layout.ts     グループを置く列
        └── variants.ts   載せる種類と、載せない種類の理由
```

部品のふるまいの約束は、コードのコメントではなくテスト（`*.test.ts`、`*.test.tsx`）に書いてある。
