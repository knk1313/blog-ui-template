export type Route = { page: "home" } | { page: "canvas" } | { page: "article"; id: string };

export function articlePath(id: string): string {
  return `/n/${encodeURIComponent(id)}`;
}

export function resolveRoute(pathname: string): Route {
  const path = pathname.replace(/\/+$/, "");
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
