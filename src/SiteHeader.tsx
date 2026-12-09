import { Button, NavMenu, PenIcon, SearchField } from "./components";
import { adminPath, withBase } from "./routes";

export function SiteHeader({ current }: { current?: string }) {
  return (
    <header className="app__header">
      <a className="app__logo" href={withBase("/")}>
        Blog UI
      </a>
      <NavMenu
        label="サイトのメニュー"
        current={current}
        items={[
          { label: "イベント", href: withBase("/events") },
          { label: "管理画面", href: adminPath("") },
        ]}
      />
      <SearchField size="sm" label="記事を検索" placeholder="キーワードで検索" />
      <Button size="sm" iconStart={<PenIcon size={16} />}>
        投稿
      </Button>
    </header>
  );
}
