import { type JSX, Match, Switch } from "solid-js";
import Explorer from "./features/openings/Explorer";
import PracticePage from "./features/practice/PracticePage";
import Settings from "./features/settings/Settings";
import { type Key, t } from "./i18n";
import { type Route, route } from "./router";

const NAV: { route: Route; label: Key }[] = [
  { route: "practice", label: "nav.practice" },
  { route: "explore", label: "nav.explore" },
];

export default function App(): JSX.Element {
  return (
    <main>
      <header>
        <h1>Solochess ♟️</h1>
        <nav>
          {NAV.map((n) => (
            <a href={`#/${n.route}`} classList={{ active: route() === n.route }}>
              {t(n.label)}
            </a>
          ))}
        </nav>
        <Settings />
      </header>
      <Switch>
        <Match when={route() === "practice"}>
          <PracticePage />
        </Match>
        <Match when={route() === "explore"}>
          <Explorer />
        </Match>
      </Switch>
    </main>
  );
}
