import { createMemo, createSignal, For } from "solid-js";
import { t } from "../../i18n";
import type { Family, OpeningsDb } from "../../openings/db";

interface Props {
  db: OpeningsDb;
  selected?: string;
  onPick: (family: Family) => void;
}

const MAX_SHOWN = 80;

export default function OpeningPicker(props: Props) {
  const [query, setQuery] = createSignal("");

  const matches = createMemo(() => {
    const q = query().trim().toLowerCase();
    const all = q
      ? props.db.families.filter((f) => f.name.toLowerCase().includes(q))
      : props.db.families;
    return { shown: all.slice(0, MAX_SHOWN), total: all.length };
  });

  return (
    <div class="picker">
      <input
        type="search"
        placeholder={t("picker.search", { count: props.db.families.length })}
        value={query()}
        onInput={(e) => setQuery(e.currentTarget.value)}
      />
      <ul>
        <For each={matches().shown}>
          {(f) => (
            <li>
              <button
                type="button"
                classList={{ active: f.name === props.selected }}
                onClick={() => props.onPick(f)}
              >
                <span>{f.name}</span>
                <small>{f.lines.length}</small>
              </button>
            </li>
          )}
        </For>
      </ul>
      {matches().total > MAX_SHOWN && (
        <p class="muted">{t("picker.showing", { shown: MAX_SHOWN, total: matches().total })}</p>
      )}
    </div>
  );
}
