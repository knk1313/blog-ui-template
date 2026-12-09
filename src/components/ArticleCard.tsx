import type { ReactNode } from "react";
import { AuthorByline, type Author } from "./AuthorByline";
import { cx } from "./cx";
import { LikeButton } from "./LikeButton";
import "./ArticleCard.css";

export const ARTICLE_CARD_LAYOUTS = ["vertical", "horizontal", "compact"] as const;
export type ArticleCardLayout = (typeof ARTICLE_CARD_LAYOUTS)[number];

export interface Article {
  id: string;
  title: string;
  excerpt?: string;
  href: string;
  /** 16:9 cover image. Not shown in the compact layout. */
  thumbnail?: string;
  author: Author;
  /** ISO 8601 date of publication. */
  publishedAt: string;
  likes: number;
  /** Price in yen for paid articles. */
  price?: number;
}

export interface ArticleCardProps {
  article: Article;
  layout?: ArticleCardLayout;
  liked?: boolean;
  defaultLiked?: boolean;
  onLikedChange?: (liked: boolean) => void;
  /** Extra controls in the footer, such as a Menu. */
  actions?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

const yen = new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" });

export function ArticleCard({
  article,
  layout = "vertical",
  liked,
  defaultLiked,
  onLikedChange,
  actions,
  headingLevel = 3,
  className,
}: ArticleCardProps) {
  const Heading = `h${headingLevel}` as const;
  const showThumb = Boolean(article.thumbnail) && layout !== "compact";
  return (
    <article className={cx("bu-card", `bu-card--${layout}`, showThumb && "has-thumb", className)}>
      {showThumb && (
        <a className="bu-card__thumb" href={article.href} tabIndex={-1} aria-hidden="true">
          <img src={article.thumbnail} alt="" loading="lazy" />
        </a>
      )}
      <div className="bu-card__body">
        {article.price !== undefined && (
          <span className="bu-card__badge">有料 {yen.format(article.price)}</span>
        )}
        <Heading className="bu-card__title">
          <a href={article.href}>{article.title}</a>
        </Heading>
        {article.excerpt && layout !== "compact" && <p className="bu-card__excerpt">{article.excerpt}</p>}
        <div className="bu-card__footer">
          <AuthorByline author={article.author} date={article.publishedAt} size="sm" />
          <div className="bu-card__actions">
            <LikeButton
              size="sm"
              count={article.likes}
              liked={liked}
              defaultLiked={defaultLiked}
              onLikedChange={onLikedChange}
            />
            {actions}
          </div>
        </div>
      </div>
    </article>
  );
}
