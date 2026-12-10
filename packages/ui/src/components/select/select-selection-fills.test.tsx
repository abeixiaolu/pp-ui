import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { PickerSelectionFills, buildSelectionRuns } from "../picker";

afterEach(() => {
  cleanup();
});

describe("buildSelectionRuns", () => {
  it("groups contiguous selected indices into runs", () => {
    expect(buildSelectionRuns([0, 1, 2, 5])).toEqual([
      { start: 0, end: 2 },
      { start: 5, end: 5 },
    ]);
  });

  it("does not merge across different group keys", () => {
    expect(buildSelectionRuns([1, 2], [null, "Africa", "Asia"])).toEqual([
      { start: 1, end: 1 },
      { start: 2, end: 2 },
    ]);
  });

  it("merges contiguous indices inside the same group", () => {
    expect(buildSelectionRuns([0, 1, 2], ["Africa", "Africa", "Africa"])).toEqual([
      { start: 0, end: 2 },
    ]);
  });
});

describe("PickerSelectionFills", () => {
  it("renders one fill covering a contiguous run including inter-item gaps", () => {
    const { container } = render(
      <PickerSelectionFills
        isMeasured
        runs={[{ start: 0, end: 1 }]}
        itemRects={[
          { top: 4, left: 4, width: 200, height: 36 },
          { top: 42, left: 4, width: 200, height: 36 },
        ]}
      />
    );

    const fill = container.querySelector("[data-slot='picker-selection-fill']") as HTMLElement;
    expect(fill).toBeTruthy();
    expect(fill.style.height).toBe("74px");
    expect(fill.style.transform).toContain("4px, 4px");
  });
});
