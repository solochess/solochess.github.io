import { describe, expect, it } from "vitest";
import { activeTab, addTab, closeTab, setActive, type TabsState, updateTab } from "./state";

const empty: TabsState = { tabs: [] };

describe("tabs state", () => {
  it("adds a tab and makes it active", () => {
    const s = addTab(addTab(empty, "a", 1), "b", 2);
    expect(s.tabs.map((t) => t.id)).toEqual(["a", "b"]);
    expect(activeTab(s)?.id).toBe("b");
    expect(activeTab(s)?.color).toBeUndefined();
  });

  it("closing the active tab activates a neighbour, and the last tab leaves none", () => {
    let s = addTab(addTab(addTab(empty, "a", 1), "b", 2), "c", 3);
    s = setActive(s, "b");
    s = closeTab(s, "b");
    expect(s.activeId).toBe("c");
    s = closeTab(closeTab(s, "c"), "a");
    expect(s.tabs).toEqual([]);
    expect(s.activeId).toBeUndefined();
  });

  it("closing an inactive tab keeps the active one", () => {
    const s = closeTab(addTab(addTab(empty, "a", 1), "b", 2), "a");
    expect(s.activeId).toBe("b");
  });

  it("ignores unknown ids", () => {
    const s = addTab(empty, "a", 1);
    expect(setActive(s, "zzz")).toBe(s);
    expect(closeTab(s, "zzz")).toBe(s);
  });

  it("patches one tab", () => {
    const s = updateTab(addTab(addTab(empty, "a", 1), "b", 2), "a", { color: "white", title: "X" });
    expect(s.tabs[0]).toMatchObject({ color: "white", title: "X" });
    expect(s.tabs[1]?.color).toBeUndefined();
  });
});
