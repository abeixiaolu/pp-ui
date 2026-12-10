import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Tooltip, TooltipProvider } from "./tooltip";
import { TooltipGroup } from "./tooltip-group";

if (typeof window.PointerEvent !== "function") {
  window.PointerEvent = class extends MouseEvent {} as typeof PointerEvent;
}

afterEach(() => {
  cleanup();
});

describe("Tooltip", () => {
  it("renders trigger without extra wrapper and shows content when defaultOpen is true", () => {
    const { container } = render(
      <Tooltip content="Copy transaction ID" defaultOpen>
        <button type="button">Copy</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Copy" });
    expect(container.firstElementChild).toBe(button);
    expect(screen.getByText("Copy transaction ID")).toBeTruthy();
  });

  it("supports controlled open state and onOpenChange callback", () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { rerender } = render(
      <Tooltip content="Refresh balance" open={false} onOpenChange={onOpenChange}>
        <button type="button">Refresh</button>
      </Tooltip>
    );

    expect(screen.queryByText("Refresh balance")).toBeNull();

    fireEvent.focus(screen.getByRole("button", { name: "Refresh" }));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.queryByText("Refresh balance")).toBeNull();

    rerender(
      <Tooltip content="Refresh balance" open onOpenChange={onOpenChange}>
        <button type="button">Refresh</button>
      </Tooltip>
    );

    expect(screen.getByText("Refresh balance")).toBeTruthy();
  });

  it("renders single and multiple keyboard shortcuts as kbd elements", () => {
    const { rerender } = render(
      <Tooltip content="Search" shortcut="⌘K" open>
        <button type="button">Search</button>
      </Tooltip>
    );

    expect(screen.getByText("Search", { selector: "span" })).toBeTruthy();
    const singleCombo = document.querySelectorAll("kbd");
    expect(Array.from(singleCombo).map((el) => el.textContent)).toEqual(["⌘", "K"]);

    rerender(
      <Tooltip content="Quick action" shortcut={["⌘", "Shift", "P"]} open>
        <button type="button">Command</button>
      </Tooltip>
    );

    const multiKbd = document.querySelectorAll("kbd");
    expect(multiKbd).toHaveLength(3);
    expect(Array.from(multiKbd).map((el) => el.textContent)).toEqual(["⌘", "⇧", "P"]);
  });

  it("does not open when disabled", () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Tooltip content="Disabled hint" disabled onOpenChange={onOpenChange}>
        <button type="button">Action</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: "Action" });
    fireEvent.focus(button);
    fireEvent.mouseEnter(button);

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.queryByText("Disabled hint")).toBeNull();
  });

  it("works inside TooltipProvider for grouped triggers", () => {
    render(
      <TooltipProvider delay={0} closeDelay={0}>
        <div>
          <Tooltip content="Bold">
            <button type="button">B</button>
          </Tooltip>
          <Tooltip content="Italic">
            <button type="button">I</button>
          </Tooltip>
        </div>
      </TooltipProvider>
    );

    fireEvent.focus(screen.getByRole("button", { name: "B" }));
    expect(screen.getByText("Bold")).toBeTruthy();

    fireEvent.focus(screen.getByRole("button", { name: "I" }));
    expect(screen.getByText("Italic")).toBeTruthy();
  });

  it("glides between TooltipGroup siblings when opening instantly", async () => {
    const { playTooltipGroupFlip } = await import("./tooltip-group");
    const animate = vi.fn<Element["animate"]>();
    const el = document.createElement("div");
    el.animate = animate as typeof el.animate;
    el.getAnimations = () => [] as Animation[];

    const played = playTooltipGroupFlip(
      el,
      { left: 0, top: 0, width: 40, height: 24 },
      { left: 48, top: 0, width: 40, height: 24 }
    );

    expect(played).toBe(true);
    expect(animate).toHaveBeenCalledTimes(1);
    const keyframes = animate.mock.calls[0]?.[0] as Array<{ transform: string }>;
    expect(keyframes[0]?.transform).toBe("translate(-48px, 0px)");
    expect(keyframes[1]?.transform).toBe("translate(0px, 0px)");

    render(
      <TooltipGroup delay={0}>
        <div>
          <Tooltip content="Bold">
            <button type="button">B</button>
          </Tooltip>
          <Tooltip content="Italic">
            <button type="button">I</button>
          </Tooltip>
        </div>
      </TooltipGroup>
    );

    fireEvent.focus(screen.getByRole("button", { name: "B" }));
    expect(screen.getByText("Bold")).toBeTruthy();
    fireEvent.focus(screen.getByRole("button", { name: "I" }));
    expect(screen.getByText("Italic")).toBeTruthy();
  });

  it("forwards ref and merges custom className onto the popup", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Tooltip ref={ref} content="Custom popup" className="custom-tooltip" open>
        <button type="button">Info</button>
      </Tooltip>
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current?.dataset.slot).toBe("tooltip-popup");
    expect(ref.current?.className).toContain("custom-tooltip");
    expect(ref.current?.className).toContain("motion-reduce:transition-opacity");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <TooltipProvider>
        <div>
          <Tooltip content="Save changes" shortcut={["⌘", "S"]} open>
            <button type="button">Save</button>
          </Tooltip>
          <Tooltip content="Disabled tooltip" disabled>
            <button type="button">Cancel</button>
          </Tooltip>
        </div>
      </TooltipProvider>
    );

    await expectNoA11yViolations(container);
  });
});
