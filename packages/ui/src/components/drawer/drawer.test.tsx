import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Drawer } from "./drawer";

describe("Drawer", () => {
  it("opens drawer when trigger is clicked", () => {
    render(
      <Drawer
        trigger={<button type="button">Open drawer</button>}
        title="Transaction Details"
        description="Reference #TX-9021"
      >
        <div>Amount: NGN 50,000</div>
      </Drawer>
    );

    fireEvent.click(screen.getByRole("button", { name: "Open drawer" }));
    expect(screen.getByText("Transaction Details")).toBeTruthy();
    expect(screen.getByText("Amount: NGN 50,000")).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Drawer defaultOpen title="Settings" description="Configure preferences">
        <div>Content</div>
      </Drawer>
    );
    await expectNoA11yViolations(container);
  });
});
