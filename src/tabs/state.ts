import type { Color } from "../chess/game";
import type { PlayedMove } from "../practice/types";

export interface Tab {
  id: string;
  /** Opening name once recognised; undefined shows a translated placeholder. */
  title?: string;
  /** Undefined until the player picks a side at the start of the tab. */
  color?: Color;
  createdAt: number;
  moves: PlayedMove[];
}

export interface TabsState {
  tabs: Tab[];
  activeId?: string;
}

/** Older saves stored this English placeholder as the title. */
export const LEGACY_NEW_TAB_TITLE = "New study";

export const tabTitle = (tab: Tab): string | undefined =>
  tab.title && tab.title !== LEGACY_NEW_TAB_TITLE ? tab.title : undefined;

export function addTab(state: TabsState, id: string, now: number): TabsState {
  const tab: Tab = { id, createdAt: now, moves: [] };
  return { tabs: [...state.tabs, tab], activeId: id };
}

export function closeTab(state: TabsState, id: string): TabsState {
  const index = state.tabs.findIndex((t) => t.id === id);
  if (index < 0) return state;
  const tabs = state.tabs.filter((t) => t.id !== id);
  const activeId = state.activeId === id ? (tabs[index] ?? tabs[index - 1])?.id : state.activeId;
  return { tabs, activeId };
}

export function setActive(state: TabsState, id: string): TabsState {
  return state.tabs.some((t) => t.id === id) ? { ...state, activeId: id } : state;
}

export function updateTab(
  state: TabsState,
  id: string,
  patch: Partial<Omit<Tab, "id">>,
): TabsState {
  return { ...state, tabs: state.tabs.map((t) => (t.id === id ? { ...t, ...patch } : t)) };
}

export const activeTab = (state: TabsState): Tab | undefined =>
  state.tabs.find((t) => t.id === state.activeId);
