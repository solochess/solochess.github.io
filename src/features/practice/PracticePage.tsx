import { createResource, For, onMount, Show } from "solid-js";
import { getEngine } from "../../engine";
import { loadOpenings } from "../../openings/load";
import { currentTab, newTab, patchTab, removeTab, selectTab, tabsState } from "../../tabs/store";
import PracticeGame from "./PracticeGame";

const loadDeps = async () => {
  const [db, engine] = await Promise.all([loadOpenings(), getEngine()]);
  return { db, engine };
};

export default function PracticePage() {
  const [deps] = createResource(loadDeps);
  onMount(() => {
    if (tabsState().tabs.length === 0) newTab();
  });

  return (
    <div class="practice">
      <div class="tabbar" role="tablist">
        <For each={tabsState().tabs}>
          {(tab) => (
            <div classList={{ tab: true, active: tab.id === tabsState().activeId }}>
              <button
                type="button"
                role="tab"
                aria-selected={tab.id === tabsState().activeId}
                onClick={() => selectTab(tab.id)}
              >
                <span aria-hidden="true">
                  {tab.color === "black" ? "♚" : tab.color ? "♔" : "＋"}
                </span>{" "}
                {tab.title}
              </button>
              <button type="button" aria-label="Close tab" onClick={() => removeTab(tab.id)}>
                ×
              </button>
            </div>
          )}
        </For>
        <button type="button" class="newtab" onClick={newTab} aria-label="New tab">
          + New
        </button>
      </div>

      <Show
        when={currentTab()?.id}
        keyed
        fallback={<p class="muted">No tabs open. Start a new one.</p>}
      >
        {(id) => {
          const tab = () => tabsState().tabs.find((t) => t.id === id);
          return (
            <Show
              when={tab()?.color}
              fallback={
                <div class="chooser">
                  <h2>Which side do you want to practise?</h2>
                  <div class="row">
                    <button
                      type="button"
                      class="primary"
                      onClick={() => patchTab(id, { color: "white" })}
                    >
                      ♔ Play White
                    </button>
                    <button
                      type="button"
                      class="primary"
                      onClick={() => patchTab(id, { color: "black" })}
                    >
                      ♚ Play Black
                    </button>
                  </div>
                </div>
              }
            >
              {(color) => (
                <Show when={deps()} fallback={<p class="muted">Loading engine…</p>}>
                  {(d) => (
                    <PracticeGame tabId={id} color={color()} db={d().db} engine={d().engine} />
                  )}
                </Show>
              )}
            </Show>
          );
        }}
      </Show>
    </div>
  );
}
