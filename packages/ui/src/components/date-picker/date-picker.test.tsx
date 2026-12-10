import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { enUS } from "../../config/locales";
import { expectNoA11yViolations } from "../../test/a11y";
import { DatePicker } from "./date-picker";

describe("DatePicker", () => {
  it("opens calendar and selects a date", () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <ConfigProvider locale={enUS}>
        <DatePicker
          aria-label="Settlement date"
          defaultValue="2026-12-01"
          onValueChange={onValueChange}
        />
      </ConfigProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Settlement date" }));
    fireEvent.click(screen.getByRole("button", { name: "15" }));
    expect(onValueChange).toHaveBeenCalledWith("2026-12-15");
  });

  it("supports size, variant, and clear action", () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <ConfigProvider locale={enUS} density="compact">
        <DatePicker
          aria-label="Clearable date"
          variant="filled"
          defaultValue="2026-12-10"
          onValueChange={onValueChange}
        />
      </ConfigProvider>
    );

    const trigger = screen.getByRole("button", { name: "Clearable date" });
    expect(trigger.getAttribute("data-size")).toBe("sm");
    expect(trigger.getAttribute("data-variant")).toBe("filled");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenCalledWith("");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <ConfigProvider locale={enUS}>
        <DatePicker aria-label="Pick date" />
      </ConfigProvider>
    );
    await expectNoA11yViolations(container);
  });
});
