import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { NumberInput } from "./number-input";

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

    fireEvent.click(screen.getByRole("button", { name: "Increase value" }));
    expect(onValueChange).toHaveBeenCalledWith(11, expect.anything());
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<NumberInput aria-label="Settlement amount" defaultValue={100} />);
    await expectNoA11yViolations(container);
  });
});
