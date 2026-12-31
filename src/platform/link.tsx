import type { AnchorHTMLAttributes } from "react";

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean };

export function Link({ prefetch: _prefetch, ...anchor }: LinkProps) {
  return <a {...anchor} />;
}
