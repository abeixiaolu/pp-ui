import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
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

    const alert = screen.getByRole("alert");
    expect(alert.getAttribute("data-slot")).toBe("alert");
    expect(alert.getAttribute("data-variant")).toBe("warning");
    expect(screen.getByText("Settlement delayed")).toBeTruthy();
    expect(screen.getByText("Bank channel maintenance in progress.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Details" })).toBeTruthy();
  });

  it("supports closable alerts with onClose callback", () => {
    const onClose = vi.fn<() => void>();
    render(<Alert variant="default" title="Dismissible" closable onClose={onClose} />);

    const closeButton = screen.getByRole("button");
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Dismissible")).toBeNull();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Alert
        variant="info"
        title="Notice"
        description="System maintenance at 02:00 UTC."
        closable
      />
    );
    await expectNoA11yViolations(container);
  });
});
