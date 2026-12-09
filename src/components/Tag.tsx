import { cx } from "./cx";
import "./Tag.css";

export const TAG_VARIANTS = ["soft", "outline"] as const;
export type TagVariant = (typeof TAG_VARIANTS)[number];

export const TAG_SIZES = ["sm", "md"] as const;
export type TagSize = (typeof TAG_SIZES)[number];

export interface TagProps {
  /** Tag text without the leading "#". */
  label: string;
  variant?: TagVariant;
  size?: TagSize;
  /** Renders a link to the tag page. */
  href?: string;
  /** Renders a toggle button (for filters) when there is no href. */
  onClick?: () => void;
  /** Pressed state of the toggle button. */
  selected?: boolean;
  className?: string;
}

export function Tag({ label, variant = "soft", size = "md", href, onClick, selected = false, className }: TagProps) {
  const classes = cx("bu-tag", `bu-tag--${variant}`, `bu-tag--${size}`, className);
  const content = (
    <>
      <span className="bu-tag__hash" aria-hidden="true">
        #
      </span>
      {label}
    </>
  );
  if (href) {
    return (
      <a className={classes} href={href}>
        {content}
      </a>
    );
  }
  if (onClick) {
    return (
      <button type="button" className={classes} aria-pressed={selected} onClick={onClick}>
        {content}
      </button>
    );
  }
  return <span className={classes}>{content}</span>;
}
