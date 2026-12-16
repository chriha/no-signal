export type Route = { view: "home" } | { view: "about" } | { view: "record"; id: string };

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, "");
  if (path === "about") return { view: "about" };
  const record = /^archive\/(\d{4})$/.exec(path);
  if (record) return { view: "record", id: record[1]! };
  return { view: "home" };
}

export const route = $state<{ current: Route }>({ current: parseRoute(location.hash) });

addEventListener("hashchange", () => {
  route.current = parseRoute(location.hash);
});
