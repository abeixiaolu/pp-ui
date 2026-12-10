import { createRef } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { PopupShield, isDisabledRow, popupMotionClass, popupPositionerClass } from "./popup";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("popup utilities", () => {
  it("exports z-index token class for popup positioner", () => {
    expect(popupPositionerClass).toContain("z-(--pp-z-popover)");
    expect(popupPositionerClass).toContain("outline-none");
  });

  it("exports adaptive origin, slide, and slow-enter/fast-exit motion classes", () => {
    expect(popupMotionClass).toContain("data-side=top:origin-bottom");
    expect(popupMotionClass).toContain("data-side=bottom:origin-top");
    expect(popupMotionClass).toContain("data-side=left:origin-right");
    expect(popupMotionClass).toContain("data-side=right:origin-left");
    expect(popupMotionClass).toContain("in-data-side=top:origin-bottom");
    expect(popupMotionClass).toContain("duration-(--pp-duration-enter-normal,160ms)");
    expect(popupMotionClass).toContain(
      "data-ending-style:duration-(--pp-duration-exit-normal,120ms)"
    );
    expect(popupMotionClass).toContain("data-starting-style:opacity-0");
    expect(popupMotionClass).toContain("data-ending-style:opacity-0");
    expect(popupMotionClass).toContain("data-starting-style:translate-y-(--popup-enter-y)");
    expect(popupMotionClass).toContain("data-ending-style:translate-y-(--popup-enter-y)");
    expect(popupMotionClass).toContain("motion-reduce:transition-opacity");
  });

  it("detects disabled rows via aria-disabled or data-disabled", () => {
    const enabled = document.createElement("div");
    expect(isDisabledRow(enabled)).toBe(false);

    const ariaFalse = document.createElement("div");
    ariaFalse.setAttribute("aria-disabled", "false");
    expect(isDisabledRow(ariaFalse)).toBe(false);

    const ariaDisabled = document.createElement("div");
    ariaDisabled.setAttribute("aria-disabled", "true");
    expect(isDisabledRow(ariaDisabled)).toBe(true);

    const dataDisabled = document.createElement("div");
    dataDisabled.setAttribute("data-disabled", "");
    expect(isDisabledRow(dataDisabled)).toBe(true);
  });
});

describe("PopupShield", () => {
  it("mounts in document.body when open and unmounts when closed", () => {
    const { rerender, unmount } = render(<PopupShield open={false} />);
    expect(document.querySelector("[data-slot='popup-shield']")).toBeNull();

    rerender(<PopupShield open />);
    const shield = document.querySelector<HTMLDivElement>("[data-slot='popup-shield']");
    expect(shield).toBeTruthy();
    expect(shield?.parentElement).toBe(document.body);
    expect(shield?.getAttribute("aria-hidden")).toBe("true");
    expect(shield?.className).toContain("z-[calc(var(--pp-z-popover,60)-1)]");

    rerender(<PopupShield open={false} />);
    expect(document.querySelector("[data-slot='popup-shield']")).toBeNull();

    rerender(<PopupShield open />);
    expect(document.querySelector("[data-slot='popup-shield']")).toBeTruthy();
    unmount();
    expect(document.querySelector("[data-slot='popup-shield']")).toBeNull();
  });

  it("computes evenodd clip-path polygon around anchor and updates on resize", () => {
    const anchor = document.createElement("button");
    document.body.appendChild(anchor);
    let rect = new DOMRect(20, 40, 120, 36);
    vi.spyOn(anchor, "getBoundingClientRect").mockImplementation(() => rect);

    const anchorRef = createRef<Element>();
    anchorRef.current = anchor;

    render(<PopupShield open anchor={anchorRef} />);
    const shield = document.querySelector<HTMLDivElement>("[data-slot='popup-shield']");
    expect(shield?.style.getPropertyValue("clip-path")).toBe(
      "polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, 20px 40px, 20px 76px, 140px 76px, 140px 40px, 20px 40px)"
    );

    rect = new DOMRect(50, 80, 100, 40);
    fireEvent(window, new Event("resize"));
    expect(shield?.style.getPropertyValue("clip-path")).toBe(
      "polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, 50px 80px, 50px 120px, 150px 120px, 150px 80px, 50px 80px)"
    );

    anchor.remove();
  });

  it("passes wheel events through to underlying scrollable container", () => {
    const scroller = document.createElement("div");
    scroller.style.overflowY = "auto";
    Object.defineProperty(scroller, "scrollHeight", { value: 600, configurable: true });
    Object.defineProperty(scroller, "clientHeight", { value: 200, configurable: true });
    Object.defineProperty(scroller, "scrollTop", { value: 0, writable: true, configurable: true });
    const scrollBySpy = vi.fn<(x: number, y: number) => void>();
    scroller.scrollBy = scrollBySpy as unknown as typeof scroller.scrollBy;

    const child = document.createElement("div");
    scroller.appendChild(child);
    document.body.appendChild(scroller);

    render(<PopupShield open />);
    const shield = document.querySelector<HTMLDivElement>("[data-slot='popup-shield']");
    expect(shield).toBeTruthy();

    const originalElementsFromPoint = document.elementsFromPoint;
    document.elementsFromPoint = vi.fn<(x: number, y: number) => Element[]>(() => [
      shield!,
      child,
      scroller,
    ]);

    try {
      const wheelEvent = new WheelEvent("wheel", {
        deltaY: 48,
        deltaMode: WheelEvent.DOM_DELTA_PIXEL,
        cancelable: true,
      });
      shield!.dispatchEvent(wheelEvent);
      expect(wheelEvent.defaultPrevented).toBe(true);
      expect(scrollBySpy).toHaveBeenCalledWith(0, 48);

      scrollBySpy.mockClear();
      const pinchEvent = new WheelEvent("wheel", {
        deltaY: 24,
        ctrlKey: true,
        cancelable: true,
      });
      shield!.dispatchEvent(pinchEvent);
      expect(pinchEvent.defaultPrevented).toBe(false);
      expect(scrollBySpy).not.toHaveBeenCalled();
    } finally {
      document.elementsFromPoint = originalElementsFromPoint;
      scroller.remove();
    }
  });
});
