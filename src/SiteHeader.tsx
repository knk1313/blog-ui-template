import { Button, PenIcon, SearchField } from "./components";
import { adminPath, withBase } from "./routes";

export function SiteHeader() {
  return (
    <header className="app__header">
      <a className="app__logo" href={withBase("/")}>
        Blog UI
      </a>
      <a className="app__nav" href={withBase("/events")}>
        イベント
      </a>
      <a className="app__nav" href={adminPath("")}>
        管理画面
      </a>
      <SearchField size="sm" label="記事を検索" placeholder="キーワードで検索" />
      <Button size="sm" iconStart={<PenIcon size={16} />}>
        投稿
      </Button>
    </header>
  );
}
