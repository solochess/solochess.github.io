import { createResource, For, onMount, Show } from "solid-js";
import { getEngine } from "../../engine";
import { t } from "../../i18n";
import { loadOpenings } from "../../openings/load";
import { tabTitle } from "../../tabs/state";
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
                {tabTitle(tab) ?? t("tab.new")}
              </button>
              <button type="button" aria-label={t("tab.close")} onClick={() => removeTab(tab.id)}>
                ×
              </button>
            </div>
          )}
        </For>
        <button type="button" class="newtab" onClick={newTab} aria-label={t("tab.add")}>
          {t("tab.addLabel")}
        </button>
      </div>

      <Show when={currentTab()?.id} keyed fallback={<p class="muted">{t("tab.none")}</p>}>
        {(id) => {
          const tab = () => tabsState().tabs.find((t) => t.id === id);
          return (
            <Show
              when={tab()?.color}
              fallback={
                <div class="chooser">
                  <h2>{t("chooser.title")}</h2>
                  <div class="row">
                    <button
                      type="button"
                      class="primary"
                      onClick={() => patchTab(id, { color: "white" })}
                    >
                      {t("chooser.white")}
                    </button>
                    <button
                      type="button"
                      class="primary"
                      onClick={() => patchTab(id, { color: "black" })}
                    >
                      {t("chooser.black")}
                    </button>
                  </div>
                </div>
              }
            >
              {(color) => (
                <Show when={deps()} fallback={<p class="muted">{t("loading.engine")}</p>}>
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
