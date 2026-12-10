import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { enUS } from "../../config/locales";
import { expectNoA11yViolations } from "../../test/a11y";
import { Empty } from "./empty";

describe("Empty", () => {
  it("renders title, description, and action", () => {
    const { container } = render(
      <Empty
        size="lg"
        title="No transactions"
        description="Try adjusting your date range."
        action={<button type="button">Reset filters</button>}
      />
    );

    expect(container.firstElementChild?.getAttribute("data-slot")).toBe("empty");
    expect(container.firstElementChild?.getAttribute("data-size")).toBe("lg");
    expect(screen.getByText("No transactions")).toBeTruthy();
    expect(screen.getByText("Try adjusting your date range.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reset filters" })).toBeTruthy();
  });

  it("falls back to locale empty text when title is omitted", () => {
    render(
      <ConfigProvider locale={enUS}>
        <Empty />
      </ConfigProvider>
    );
    expect(screen.getByText(enUS.common.empty)).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Empty title="No data" description="Nothing to display." />);
    await expectNoA11yViolations(container);
  });
});
