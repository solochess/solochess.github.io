import { createSignal } from "solid-js";
import { activeTab, addTab, closeTab, setActive, type TabsState, updateTab } from "./state";

const KEY = "solochess:tabs:v1";

export function loadTabs(storage?: Pick<Storage, "getItem">): TabsState {
  try {
    const raw = (storage ?? localStorage).getItem(KEY);
    if (raw) return JSON.parse(raw) as TabsState;
  } catch {
    // Corrupt or blocked storage: start fresh.
  }
  return { tabs: [] };
}

export function saveTabs(state: TabsState, storage?: Pick<Storage, "setItem">): void {
  try {
    (storage ?? localStorage).setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private mode): tabs just won't persist.
  }
}

const [state, setState] = createSignal<TabsState>(loadTabs());

const apply = (fn: (s: TabsState) => TabsState) => {
  const next = fn(state());
  setState(next);
  saveTabs(next);
};

export const tabsState = state;
export const currentTab = () => activeTab(state());
export const newTab = () => apply((s) => addTab(s, crypto.randomUUID(), Date.now()));
export const removeTab = (id: string) => apply((s) => closeTab(s, id));
export const selectTab = (id: string) => apply((s) => setActive(s, id));
export const patchTab = (id: string, patch: Parameters<typeof updateTab>[2]) =>
  apply((s) => updateTab(s, id, patch));
