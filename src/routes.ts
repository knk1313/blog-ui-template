export type Route = { page: "home" } | { page: "canvas" } | { page: "article"; id: string };

export function withBase(path: string, base: string = import.meta.env.BASE_URL): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  return base.replace(/\/+$/, "") + path;
}

export function articlePath(id: string, base: string = import.meta.env.BASE_URL): string {
  return withBase(`/n/${encodeURIComponent(id)}`, base);
}

export function resolveRoute(pathname: string, base: string = import.meta.env.BASE_URL): Route {
  const prefix = base.replace(/\/+$/, "").toLowerCase();
  const head = pathname.slice(0, prefix.length + 1).toLowerCase();
  if (prefix && head !== prefix && head !== `${prefix}/`) return { page: "home" };
  const path = pathname.slice(prefix.length).replace(/\/+$/, "");
  if (path === "/canvas") return { page: "canvas" };
  const match = /^\/n\/([^/]+)$/.exec(path);
  if (match) {
    try {
      return { page: "article", id: decodeURIComponent(match[1]) };
    } catch {
      return { page: "article", id: match[1] };
    }
  }
  return { page: "home" };
}
