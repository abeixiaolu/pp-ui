import { useRef } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { useFluidHover, useRegisterFluidHoverItem } from "../../hooks/use-fluid-hover";
import { FluidHoverHighlight } from "./fluid-hover-highlight";

interface DemoItem {
  id: string;
  label: string;
  disabled?: boolean;
  top: number;
  height: number;
}

const DEMO_ITEMS: DemoItem[] = [
  { id: "a", label: "Alpha", top: 4, height: 32 },
  { id: "b", label: "Beta", top: 40, height: 40 },
  { id: "c", label: "Gamma", disabled: true, top: 84, height: 32 },
];

function mockElementBox(
  el: HTMLElement,
  box: { left: number; top: number; width: number; height: number }
) {
  Object.defineProperty(el, "offsetLeft", { configurable: true, value: box.left });
  Object.defineProperty(el, "offsetTop", { configurable: true, value: box.top });
  Object.defineProperty(el, "offsetWidth", { configurable: true, value: box.width });
  Object.defineProperty(el, "offsetHeight", { configurable: true, value: box.height });
  el.getBoundingClientRect = () =>
    ({
      left: box.left,
      top: box.top,
      right: box.left + box.width,
      bottom: box.top + box.height,
      width: box.width,
      height: box.height,
      x: box.left,
      y: box.top,
      toJSON: () => ({}),
    }) as DOMRect;
}

function DemoRow({
  item,
  index,
  registerItem,
}: {
  item: DemoItem;
  index: number;
  registerItem: (index: number, el: HTMLElement | null) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useRegisterFluidHoverItem(registerItem, index, ref);

  return (
    <div
      ref={(el) => {
        ref.current = el;
        if (el) mockElementBox(el, { left: 4, top: item.top, width: 200, height: item.height });
      }}
      data-testid={`row-${item.id}`}
      aria-disabled={item.disabled ? "true" : undefined}
      data-disabled={item.disabled ? "" : undefined}
    >
      {item.label}
    </div>
  );
}

function FluidHoverListDemo() {
  const listRef = useRef<HTMLDivElement>(null);
  const hover = useFluidHover(listRef, {
    isItemDisabled: (el) =>
      el.hasAttribute("data-disabled") || el.getAttribute("aria-disabled") === "true",
  });

  return (
    <div ref={listRef} data-testid="list" className="relative" {...hover.handlers}>
      <FluidHoverHighlight
        activeIndex={hover.activeIndex}
        itemRects={hover.itemRects}
        isMeasured={hover.isMeasured}
        session={hover.session}
        className="rounded-pp-sm"
      />
      {DEMO_ITEMS.map((item, index) => (
        <DemoRow key={item.id} item={item} index={index} registerItem={hover.registerItem} />
      ))}
    </div>
  );
}

describe("FluidHoverHighlight", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("mounts on hover, glides between items, and includes motion-reduce class", () => {
    const { container } = render(<FluidHoverListDemo />);

    act(() => {
      vi.advanceTimersByTime(32);
    });

    expect(container.querySelector("[data-slot='fluid-hover-highlight']")).toBeNull();

    const listbox = screen.getByTestId("list");
    const alpha = screen.getByTestId("row-a");
    const beta = screen.getByTestId("row-b");

    fireEvent.mouseEnter(listbox);
    fireEvent.mouseMove(alpha, { clientX: 20, clientY: 16 });
    act(() => {
      vi.advanceTimersByTime(16);
    });

    const highlight = container.querySelector<HTMLElement>("[data-slot='fluid-hover-highlight']");
    expect(highlight).toBeTruthy();
    expect(highlight?.getAttribute("data-state")).toBe("visible");
    expect(highlight?.style.transform).toBe("translate3d(4px, 4px, 0)");
    expect(highlight?.style.width).toBe("200px");
    expect(highlight?.style.height).toBe("32px");
    expect(highlight?.className).toContain("motion-reduce:transition-opacity");
    expect(highlight?.className).toContain("transition-opacity");

    act(() => {
      vi.advanceTimersByTime(16);
    });
    expect(highlight?.className).toContain("transition-[transform,width,height,opacity]");

    fireEvent.mouseMove(beta, { clientX: 20, clientY: 56 });
    act(() => {
      vi.advanceTimersByTime(16);
    });

    expect(highlight?.style.transform).toBe("translate3d(4px, 40px, 0)");
    expect(highlight?.style.height).toBe("40px");
  });

  it("skips disabled items and fades out in place on mouse leave", () => {
    const { container } = render(<FluidHoverListDemo />);

    act(() => {
      vi.advanceTimersByTime(32);
    });

    const listbox = screen.getByTestId("list");
    const alpha = screen.getByTestId("row-a");
    const gamma = screen.getByTestId("row-c");

    fireEvent.mouseEnter(listbox);
    fireEvent.mouseMove(alpha, { clientX: 20, clientY: 16 });
    act(() => {
      vi.advanceTimersByTime(32);
    });

    const highlight = container.querySelector<HTMLElement>("[data-slot='fluid-hover-highlight']");
    expect(highlight?.getAttribute("data-state")).toBe("visible");
    expect(highlight?.style.transform).toBe("translate3d(4px, 4px, 0)");

    fireEvent.mouseMove(gamma, { clientX: 20, clientY: 96 });
    act(() => {
      vi.advanceTimersByTime(16);
    });

    expect(highlight?.getAttribute("data-state")).toBe("hidden");
    expect(highlight?.className).toContain("opacity-0");
    expect(highlight?.style.transform).toBe("translate3d(4px, 4px, 0)");

    fireEvent.mouseMove(alpha, { clientX: 20, clientY: 16 });
    act(() => {
      vi.advanceTimersByTime(16);
    });
    expect(highlight?.getAttribute("data-state")).toBe("visible");

    fireEvent.mouseLeave(listbox);
    expect(highlight?.getAttribute("data-state")).toBe("hidden");
    expect(highlight?.className).toContain("opacity-0");
  });
});
