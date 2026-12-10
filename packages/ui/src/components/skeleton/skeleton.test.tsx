import { render } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("renders with aria-hidden and variant classes", () => {
    const { container } = render(<Skeleton variant="circular" />);
    const el = container.firstElementChild;
    expect(el?.getAttribute("aria-hidden")).toBe("true");
    expect(el?.className).toContain("rounded-full");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Skeleton />);
    await expectNoA11yViolations(container);
  });
});
