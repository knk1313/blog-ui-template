export type Route =
  | { page: "home" }
  | { page: "canvas" }
  | { page: "article"; id: string }
  | { page: "events" }
  | { page: "event"; id: string };

export function withBase(path: string, base: string = import.meta.env.BASE_URL): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  return base.replace(/\/+$/, "") + path;
}

export function articlePath(id: string, base: string = import.meta.env.BASE_URL): string {
  return withBase(`/n/${encodeURIComponent(id)}`, base);
}

export function eventPath(id: string, base: string = import.meta.env.BASE_URL): string {
  return withBase(`/events/${encodeURIComponent(id)}`, base);
}

export function resolveRoute(pathname: string, base: string = import.meta.env.BASE_URL): Route {
  const prefix = base.replace(/\/+$/, "").toLowerCase();
  const head = pathname.slice(0, prefix.length + 1).toLowerCase();
  if (prefix && head !== prefix && head !== `${prefix}/`) return { page: "home" };
  const path = pathname.slice(prefix.length).replace(/\/+$/, "");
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
