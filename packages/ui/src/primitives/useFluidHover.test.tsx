import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";

import { useFluidHover } from "./useFluidHover";

afterEach(() => {
  cleanup();
});

function Harness() {
  const hover = useFluidHover<HTMLDivElement>();

  return (
    <div
      ref={hover.containerRef}
      className={hover.containerClassName}
      {...hover.handlers}
      data-testid="container"
    >
      <div
        ref={hover.indicatorRef}
        className={hover.indicatorClassName}
        data-testid="indicator"
      />
      <button type="button" data-fluid-hover-item data-testid="item-a">
        A
      </button>
      <button type="button" data-fluid-hover-item data-testid="item-b">
        B
      </button>
      <button
        type="button"
        data-testid="keyboard-a"
        onClick={(event) => {
          const item = event.currentTarget.parentElement?.querySelector<HTMLElement>(
            '[data-testid="item-a"]'
          );
          hover.setActiveElement(item ?? null);
        }}
      >
        keyboard A
      </button>
      <button
        type="button"
        data-testid="keyboard-b"
        onClick={(event) => {
          const item = event.currentTarget.parentElement?.querySelector<HTMLElement>(
            '[data-testid="item-b"]'
          );
          hover.setActiveElement(item ?? null);
        }}
      >
        keyboard B
      </button>
    </div>
  );
}

function getIndicator() {
  return document.querySelector<HTMLElement>('[data-testid="indicator"]')!;
}

describe("useFluidHover", () => {
  it("首次进入不带 data-moving=true（不飞入），仅淡入", () => {
    const { getByTestId } = render(<Harness />);
    const indicator = getIndicator();

    fireEvent.mouseEnter(getByTestId("container"));
    fireEvent.mouseMove(getByTestId("item-a"));

    expect(indicator.getAttribute("data-moving")).not.toBe("true");
    expect(indicator.style.getPropertyValue("--hover-opacity")).toBe("1");
    expect(getByTestId("item-a").getAttribute("data-fluid-hover-active")).toBe("");
  });

  it("项间切换开启 data-moving=true", () => {
    const { getByTestId } = render(<Harness />);
    const indicator = getIndicator();

    fireEvent.mouseEnter(getByTestId("container"));
    fireEvent.mouseMove(getByTestId("item-a"));
    // 首次进入仍是 Enter，不位移。
    expect(indicator.getAttribute("data-moving")).not.toBe("true");

    fireEvent.mouseMove(getByTestId("item-b"));
    expect(indicator.getAttribute("data-moving")).toBe("true");
  });

  it("离开后重置状态：原地淡出、不再位移", () => {
    const { getByTestId } = render(<Harness />);
    const indicator = getIndicator();

    fireEvent.mouseEnter(getByTestId("container"));
    fireEvent.mouseMove(getByTestId("item-a"));
    fireEvent.mouseMove(getByTestId("item-b"));
    expect(indicator.getAttribute("data-moving")).toBe("true");

    fireEvent.mouseLeave(getByTestId("container"));

    expect(indicator.getAttribute("data-moving")).not.toBe("true");
    expect(indicator.style.getPropertyValue("--hover-opacity")).toBe("0");
    expect(getByTestId("item-b").getAttribute("data-fluid-hover-active")).toBeNull();
  });

  it("键盘 setActiveElement 与鼠标共用同一指示层，且只保留一个高亮", () => {
    const { getByTestId } = render(<Harness />);
    const indicator = getIndicator();
    const itemA = getByTestId("item-a");
    const itemB = getByTestId("item-b");

    // 首次键盘选中：Enter，不位移。
    fireEvent.click(getByTestId("keyboard-a"));
    expect(indicator.getAttribute("data-moving")).not.toBe("true");
    expect(itemA.getAttribute("data-fluid-hover-active")).toBe("");

    // 键盘在同一指示层上切换：Move，并且旧项高亮被清除（无双高亮）。
    fireEvent.click(getByTestId("keyboard-b"));
    expect(indicator.getAttribute("data-moving")).toBe("true");
    expect(itemB.getAttribute("data-fluid-hover-active")).toBe("");
    expect(itemA.getAttribute("data-fluid-hover-active")).toBeNull();
  });

  it("clear() 淡出并清空高亮", () => {
    const { getByTestId } = render(<Harness />);
    const indicator = getIndicator();

    fireEvent.mouseEnter(getByTestId("container"));
    fireEvent.mouseMove(getByTestId("item-a"));
    fireEvent.mouseLeave(getByTestId("container"));

    expect(indicator.style.getPropertyValue("--hover-opacity")).toBe("0");
    expect(indicator.getAttribute("data-moving")).not.toBe("true");
  });
});
