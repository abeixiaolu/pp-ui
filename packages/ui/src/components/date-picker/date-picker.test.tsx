import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { DatePicker } from "./date-picker";

describe("DatePicker", () => {
  it("opens calendar and selects a date", () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <DatePicker
        aria-label="Settlement date"
        defaultValue="2026-12-01"
        onValueChange={onValueChange}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Settlement date" }));
    fireEvent.click(screen.getByRole("button", { name: "15" }));
    expect(onValueChange).toHaveBeenCalledWith("2026-12-15");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<DatePicker aria-label="Pick date" />);
    await expectNoA11yViolations(container);
  });
});
