export type Route =
  | { page: "home" }
  | { page: "canvas" }
  | { page: "article"; id: string }
  | { page: "events" }
  | { page: "event"; id: string };

export function articlePath(id: string): string {
  return `/n/${encodeURIComponent(id)}`;
}

export function resolveRoute(pathname: string): Route {
  const path = pathname.replace(/\/+$/, "");
  if (path === "/canvas") return { page: "canvas" };
  if (path === "/events") return { page: "events" };
  const article = /^\/n\/([^/]+)$/.exec(path);
  if (article) return { page: "article", id: decodeId(article[1]) };
  const event = /^\/events\/([^/]+)$/.exec(path);
  if (event) return { page: "event", id: decodeId(event[1]) };
  return { page: "home" };
}

function decodeId(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
