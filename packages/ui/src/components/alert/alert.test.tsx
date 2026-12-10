import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Alert } from "./alert";

describe("Alert", () => {
  it("renders title, description, and action", () => {
    render(
      <Alert
        variant="warning"
        title="Settlement delayed"
        description="Bank channel maintenance in progress."
        action={<button type="button">Details</button>}
      />
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("Settlement delayed")).toBeTruthy();
    expect(screen.getByText("Bank channel maintenance in progress.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Details" })).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Alert variant="info" title="Notice" description="System maintenance at 02:00 UTC." />
    );
    await expectNoA11yViolations(container);
  });
});
