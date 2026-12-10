import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Popover } from "./popover";

describe("Popover", () => {
  it("opens popup when trigger is clicked", () => {
    render(
      <Popover trigger={<button type="button">Open info</button>}>
        <div>Settlement cut-off is 17:00 UTC.</div>
      </Popover>
    );

    fireEvent.click(screen.getByRole("button", { name: "Open info" }));
    expect(screen.getByText("Settlement cut-off is 17:00 UTC.")).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Popover defaultOpen trigger={<button type="button">Info</button>}>
        <div>Details</div>
      </Popover>
    );
    await expectNoA11yViolations(container);
  });
});
