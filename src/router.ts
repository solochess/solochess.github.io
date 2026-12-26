import { createSignal } from "solid-js";

export type Route = "practice" | "explore";
const ROUTES: Route[] = ["practice", "explore"];

// Hash routing: GitHub Pages has no SPA fallback, so deep links must not hit the server.
const parse = (): Route => {
  const name = location.hash.replace(/^#\/?/, "");
  return ROUTES.find((r) => r === name) ?? "practice";
};

const [route, setRoute] = createSignal<Route>(parse());
window.addEventListener("hashchange", () => setRoute(parse()));

export { route };
