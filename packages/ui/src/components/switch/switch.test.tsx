import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import { Switch } from "./switch";

// jsdom 没有 PointerEvent，Base UI 的点击会用它转发给隐藏的 checkbox。
if (typeof window.PointerEvent !== "function") {
  window.PointerEvent = class extends MouseEvent {} as typeof PointerEvent;
}

afterEach(() => {
  cleanup();
});

describe("Switch", () => {
  it("renders an unchecked switch at the default size", () => {
    render(<Switch aria-label="Notify" className="custom-class" />);

    const sw = screen.getByRole("switch", { name: "Notify" });
    expect(sw.getAttribute("aria-checked")).toBe("false");
    expect(sw.dataset.size).toBe("md");
    expect(sw.className).toContain("custom-class");
  });

  it("toggles and reports the next checked state", () => {
    const onCheckedChange = vi.fn<(checked: boolean) => void>();
    render(<Switch aria-label="Notify" onCheckedChange={onCheckedChange} />);

    fireEvent.click(screen.getByRole("switch", { name: "Notify" }));
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.getByRole("switch", { name: "Notify" }).getAttribute("aria-checked")).toBe(
      "true"
    );
  });

  it("inherits compact density from ConfigProvider", () => {
    render(
      <ConfigProvider density="compact">
        <Switch aria-label="Compact" />
      </ConfigProvider>
    );

    expect(screen.getByRole("switch", { name: "Compact" }).dataset.size).toBe("sm");
  });

  it("does not toggle when disabled", () => {
    const onCheckedChange = vi.fn<(checked: boolean) => void>();
    render(
      <Switch aria-label="Locked" disabled defaultChecked onCheckedChange={onCheckedChange} />
    );

    const sw = screen.getByRole("switch", { name: "Locked" });
    expect(sw.hasAttribute("data-disabled")).toBe(true);
    fireEvent.click(sw);
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(sw.getAttribute("aria-checked")).toBe("true");
  });

  it("forwards ref to the root element", () => {
    const ref = createRef<HTMLElement>();
    render(<Switch ref={ref} aria-label="Ref" />);

    expect(ref.current).toBeInstanceOf(HTMLElement);
    expect(ref.current?.getAttribute("aria-label")).toBe("Ref");
  });

  it("applies group and tactile thumb deformation classes for md and sm sizes", () => {
    render(
      <div>
        <Switch aria-label="Medium" size="md" />
        <Switch aria-label="Small" size="sm" />
      </div>
    );

    const mdRoot = screen.getByRole("switch", { name: "Medium" });
    const mdThumb = mdRoot.firstElementChild as HTMLElement | null;
    expect(mdRoot.className).toContain("group");
    expect(mdThumb?.className).toContain("motion-reduce:transition-none");
    expect(mdThumb?.className).toContain("not-data-disabled:group-hover:w-[20px]");
    expect(mdThumb?.className).toContain("not-data-disabled:group-active:w-[22px]");
    expect(mdThumb?.className).toContain(
      "not-data-disabled:data-checked:group-hover:translate-x-[20px]"
    );
    expect(mdThumb?.className).toContain(
      "not-data-disabled:data-checked:group-active:translate-x-[18px]"
    );

    const smRoot = screen.getByRole("switch", { name: "Small" });
    const smThumb = smRoot.firstElementChild as HTMLElement | null;
    expect(smRoot.className).toContain("group");
    expect(smThumb?.className).toContain("not-data-disabled:group-hover:w-[14.5px]");
    expect(smThumb?.className).toContain("not-data-disabled:group-active:w-[16px]");
    expect(smThumb?.className).toContain(
      "not-data-disabled:data-checked:group-hover:translate-x-[14.5px]"
    );
    expect(smThumb?.className).toContain(
      "not-data-disabled:data-checked:group-active:translate-x-[13px]"
    );
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Switch aria-label="On" defaultChecked />
        <Switch aria-label="Off" />
        <Switch aria-label="On disabled" defaultChecked disabled />
        <Switch aria-label="Off disabled" disabled />
      </div>
    );

    await expectNoA11yViolations(container);
  });
});
