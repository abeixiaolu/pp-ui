import { render } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("renders with aria-hidden and variant attributes", () => {
    const { container } = render(<Skeleton variant="circular" />);
    const el = container.firstElementChild;
    expect(el?.getAttribute("aria-hidden")).toBe("true");
    expect(el?.getAttribute("data-slot")).toBe("skeleton");
    expect(el?.getAttribute("data-variant")).toBe("circular");
    expect(el?.className).toContain("rounded-full");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Skeleton />);
    await expectNoA11yViolations(container);
  });
});
