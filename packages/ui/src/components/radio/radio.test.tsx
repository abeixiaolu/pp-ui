import { createRef } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Radio, RadioCard, RadioGroup } from "./radio";

// jsdom 没有 PointerEvent，Base UI 的点击会用它转发给隐藏的 input。
if (typeof window.PointerEvent !== "function") {
  window.PointerEvent = class extends MouseEvent {} as typeof PointerEvent;
}

afterEach(() => {
  cleanup();
});

describe("Radio", () => {
  it("renders an unchecked option and checks it on click", () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <RadioGroup aria-label="Fruit" onValueChange={onValueChange}>
        <Radio value="apple">Apple</Radio>
        <Radio value="pear" className="custom-class">
          Pear
        </Radio>
      </RadioGroup>
    );

    const apple = screen.getByRole("radio", { name: "Apple" });
    const pear = screen.getByRole("radio", { name: "Pear" });
    expect(apple.getAttribute("aria-checked")).toBe("false");
    expect(pear.closest("label")?.className).toContain("custom-class");

    fireEvent.click(pear);
    expect(onValueChange).toHaveBeenCalledWith("pear", expect.anything());
    expect(pear.getAttribute("aria-checked")).toBe("true");
    expect(apple.getAttribute("aria-checked")).toBe("false");
  });

  it("selects an option when it receives focus", async () => {
    render(
      <RadioGroup aria-label="Fruit" defaultValue="apple">
        <Radio value="apple">Apple</Radio>
        <Radio value="pear">Pear</Radio>
      </RadioGroup>
    );

    const pear = screen.getByRole("radio", { name: "Pear" });
    await act(async () => {
      fireEvent.focus(pear);
      await Promise.resolve();
    });
    expect(pear.getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "Apple" }).getAttribute("aria-checked")).toBe("false");
  });

  it("does not change the value when an option is disabled", () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <RadioGroup aria-label="Fruit" defaultValue="apple" onValueChange={onValueChange}>
        <Radio value="apple">Apple</Radio>
        <Radio value="pear" disabled>
          Pear
        </Radio>
      </RadioGroup>
    );

    const pear = screen.getByRole("radio", { name: "Pear" });
    expect(pear.getAttribute("aria-disabled")).toBe("true");
    fireEvent.focus(pear);
    fireEvent.click(pear);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("radio", { name: "Apple" }).getAttribute("aria-checked")).toBe("true");
  });

  it("places options with the requested orientation and gap", () => {
    render(
      <RadioGroup aria-label="Loose" orientation="horizontal" gap="40">
        <Radio value="a">A</Radio>
      </RadioGroup>
    );

    const group = screen.getByRole("radiogroup", { name: "Loose" });
    expect(group.dataset.orientation).toBe("horizontal");
    expect(group.dataset.gap).toBe("40");
    expect(group.className).toContain("gap-x-10");
  });

  it("uses a 12px gap for vertical groups", () => {
    render(
      <RadioGroup aria-label="Stacked" orientation="vertical">
        <Radio value="a">A</Radio>
      </RadioGroup>
    );

    expect(screen.getByRole("radiogroup", { name: "Stacked" }).className).toContain("gap-3");
  });

  it("forwards ref to the radio control", () => {
    const ref = createRef<HTMLElement>();
    render(
      <RadioGroup aria-label="Ref">
        <Radio ref={ref} value="a">
          A
        </Radio>
      </RadioGroup>
    );

    expect(ref.current).toBeInstanceOf(HTMLElement);
    expect(ref.current?.getAttribute("role")).toBe("radio");
  });

  it("selects a card and exposes its text as the accessible name", () => {
    render(
      <RadioGroup aria-label="Accounts" defaultValue="palm">
        <RadioCard
          value="palm"
          title="PalmPay"
          meta="(0041****456)"
          description="Jennifer Martinez"
        />
        <RadioCard value="bank" title="ONELOOP" description="004145****456" disabled />
      </RadioGroup>
    );

    expect(screen.getByRole("radio", { name: /PalmPay/ }).getAttribute("aria-checked")).toBe(
      "true"
    );
    expect(screen.getByRole("radio", { name: /ONELOOP/ }).getAttribute("aria-disabled")).toBe(
      "true"
    );
  });

  it("keeps the indicator mounted and toggles data-checked and data-unchecked", () => {
    render(
      <RadioGroup aria-label="Fruit" defaultValue="apple">
        <Radio value="apple">Apple</Radio>
        <Radio value="pear">Pear</Radio>
      </RadioGroup>
    );

    const apple = screen.getByRole("radio", { name: "Apple" });
    const pear = screen.getByRole("radio", { name: "Pear" });
    const appleIndicator = apple.firstElementChild as HTMLElement | null;
    const pearIndicator = pear.firstElementChild as HTMLElement | null;

    expect(appleIndicator).not.toBeNull();
    expect(pearIndicator).not.toBeNull();
    expect(appleIndicator?.hasAttribute("data-checked")).toBe(true);
    expect(pearIndicator?.hasAttribute("data-unchecked")).toBe(true);
    expect(pearIndicator?.className).toContain("data-unchecked:scale-0");
    expect(pearIndicator?.className).toContain("data-unchecked:opacity-0");
    expect(pearIndicator?.className).toContain("motion-reduce:data-unchecked:scale-100");

    fireEvent.click(pear);
    expect(pearIndicator?.hasAttribute("data-checked")).toBe(true);
    expect(appleIndicator?.hasAttribute("data-unchecked")).toBe(true);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <RadioGroup aria-label="States" defaultValue="on">
          <Radio value="on">On</Radio>
          <Radio value="off">Off</Radio>
          <Radio value="locked" disabled>
            Locked
          </Radio>
        </RadioGroup>
        <RadioGroup aria-label="Cards" defaultValue="palm">
          <RadioCard value="palm" title="PalmPay" description="Jennifer Martinez" />
        </RadioGroup>
      </div>
    );

    await expectNoA11yViolations(container);
  });
});
