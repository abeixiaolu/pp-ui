import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Empty } from "./empty";

describe("Empty", () => {
  it("renders title, description, and action", () => {
    render(
      <Empty
        title="No transactions"
        description="Try adjusting your date range."
        action={<button type="button">Reset filters</button>}
      />
    );

    expect(screen.getByText("No transactions")).toBeTruthy();
    expect(screen.getByText("Try adjusting your date range.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reset filters" })).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Empty title="No data" description="Nothing to display." />);
    await expectNoA11yViolations(container);
  });
});
