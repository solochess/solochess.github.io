import { type JSX, Match, Switch } from "solid-js";
import Explorer from "./features/openings/Explorer";
import PracticePage from "./features/practice/PracticePage";
import { type Route, route } from "./router";

const NAV: { route: Route; label: string }[] = [
  { route: "practice", label: "Practice" },
  { route: "explore", label: "Explore" },
];

export default function App(): JSX.Element {
  return (
    <main>
      <header>
        <h1>Solochess ♟️</h1>
        <nav>
          {NAV.map((n) => (
            <a href={`#/${n.route}`} classList={{ active: route() === n.route }}>
              {n.label}
            </a>
          ))}
        </nav>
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
