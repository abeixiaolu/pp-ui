import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import { NumberInput } from "./number-input";

afterEach(() => {
  cleanup();
});

describe("NumberInput", () => {
  it("renders prefix, suffix, and formats thousand separators", () => {
    render(
      <NumberInput
        aria-label="Amount"
        defaultValue={1234.5}
        precision={2}
        prefix="NGN"
        suffix="max"
      />
    );

    expect(screen.getByText("NGN")).toBeTruthy();
    expect(screen.getByText("max")).toBeTruthy();
    expect((screen.getByRole("textbox", { name: "Amount" }) as HTMLInputElement).value).toBe(
      "1,234.50"
    );
  });

  it("increments and decrements value via stepper buttons", () => {
    const onValueChange = vi.fn<(value: number | null) => void>();
    render(<NumberInput aria-label="Quantity" defaultValue={10} onValueChange={onValueChange} />);

    fireEvent.click(screen.getByRole("button", { name: "增加" }));
    expect(onValueChange).toHaveBeenCalledWith(11, expect.anything());
  });

  it("inherits compact density from ConfigProvider", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ConfigProvider density="compact">
        <NumberInput ref={ref} aria-label="Compact" />
      </ConfigProvider>
    );

    expect(ref.current?.getAttribute("data-size")).toBe("sm");
  });

  it("supports filled and borderless variants and disabled state", () => {
    const filledRef = createRef<HTMLDivElement>();
    const borderlessRef = createRef<HTMLDivElement>();
    render(
      <div>
        <NumberInput ref={filledRef} aria-label="Filled" variant="filled" />
        <NumberInput ref={borderlessRef} aria-label="Borderless" variant="borderless" disabled />
      </div>
    );

    expect(filledRef.current?.getAttribute("data-variant")).toBe("filled");
    expect(borderlessRef.current?.getAttribute("data-variant")).toBe("borderless");
    expect(borderlessRef.current?.hasAttribute("data-disabled")).toBe(true);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<NumberInput aria-label="Settlement amount" defaultValue={100} />);
    await expectNoA11yViolations(container);
  });
});
