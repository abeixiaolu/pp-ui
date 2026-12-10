import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import { Checkbox, CheckboxGroup } from "./checkbox";

if (typeof window !== "undefined" && !window.PointerEvent) {
  (window as unknown as Record<string, unknown>).PointerEvent = window.MouseEvent;
}

afterEach(() => {
  cleanup();
});

describe("Checkbox", () => {
  it("renders label and toggles checked state", () => {
    const onCheckedChange = vi.fn<(checked: boolean) => void>();
    render(<Checkbox onCheckedChange={onCheckedChange}>Accept terms</Checkbox>);

    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
    expect(checkbox.getAttribute("data-size")).toBe("md");

    fireEvent.click(checkbox);
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it("supports CheckboxGroup controlled values", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(
      <CheckboxGroup value={["a"]} onValueChange={onValueChange}>
        <Checkbox value="a">Option A</Checkbox>
        <Checkbox value="b">Option B</Checkbox>
      </CheckboxGroup>
    );

    const optA = screen.getByRole("checkbox", { name: "Option A" });
    const optB = screen.getByRole("checkbox", { name: "Option B" });
    expect(optA.getAttribute("aria-checked")).toBe("true");
    expect(optB.getAttribute("aria-checked")).toBe("false");

    fireEvent.click(optB);
    expect(onValueChange).toHaveBeenCalledWith(["a", "b"], expect.anything());
  });

  it("inherits compact density from ConfigProvider", () => {
    render(
      <ConfigProvider density="compact">
        <Checkbox>Compact</Checkbox>
      </ConfigProvider>
    );

    expect(screen.getByRole("checkbox", { name: "Compact" }).getAttribute("data-size")).toBe("sm");
  });

  it("supports indeterminate, disabled, and ref forwarding", () => {
    const ref = createRef<HTMLElement>();
    render(
      <div>
        <Checkbox ref={ref} indeterminate>
          Select all
        </Checkbox>
        <Checkbox disabled>Disabled</Checkbox>
      </div>
    );

    expect(ref.current).toBeInstanceOf(HTMLElement);
    expect(screen.getByRole("checkbox", { name: "Select all" }).getAttribute("aria-checked")).toBe(
      "mixed"
    );
    expect(screen.getByRole("checkbox", { name: "Disabled" }).hasAttribute("data-disabled")).toBe(
      true
    );
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <CheckboxGroup aria-label="Permissions">
        <Checkbox value="read">Read</Checkbox>
        <Checkbox value="write">Write</Checkbox>
      </CheckboxGroup>
    );
    await expectNoA11yViolations(container);
  });
});
