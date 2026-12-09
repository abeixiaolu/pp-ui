import { createRef } from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { expectNoA11yViolations } from "../../test/a11y";
import { IconSwap } from "./icon-swap";

afterEach(() => {
  cleanup();
});

describe("IconSwap", () => {
  it("keeps both icons mounted and toggles visibility and data-swapped", () => {
    const { container, rerender } = render(
      <IconSwap
        swapped={false}
        from={<span data-testid="from-icon">A</span>}
        to={<span data-testid="to-icon">B</span>}
      />
    );

    const root = container.firstElementChild as HTMLSpanElement;
    const fromSlot = root.querySelector('[data-slot="from"]') as HTMLSpanElement;
    const toSlot = root.querySelector('[data-slot="to"]') as HTMLSpanElement;

    expect(root.hasAttribute("data-swapped")).toBe(false);
    expect(fromSlot.getAttribute("aria-hidden")).toBeNull();
    expect(toSlot.getAttribute("aria-hidden")).toBe("true");
    expect(fromSlot.className).toContain("opacity-100");
    expect(toSlot.className).toContain("opacity-0");
    expect(toSlot.className).toContain("pointer-events-none");

    rerender(
      <IconSwap
        swapped
        from={<span data-testid="from-icon">A</span>}
        to={<span data-testid="to-icon">B</span>}
      />
    );

    expect(root.hasAttribute("data-swapped")).toBe(true);
    expect(fromSlot.getAttribute("aria-hidden")).toBe("true");
    expect(toSlot.getAttribute("aria-hidden")).toBeNull();
    expect(fromSlot.className).toContain("opacity-0");
    expect(fromSlot.className).toContain("pointer-events-none");
    expect(toSlot.className).toContain("opacity-100");
  });

  it("forwards ref and merges custom className", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <IconSwap
        ref={ref}
        swapped={false}
        from={<span>A</span>}
        to={<span>B</span>}
        className="custom-swap"
      />
    );

    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
    expect(ref.current?.className).toContain("custom-swap");
  });

  it("has no accessibility violations in both states", async () => {
    const { container } = render(
      <div>
        <button type="button" aria-label="Copy">
          <IconSwap
            swapped={false}
            from={
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <rect width="12" height="12" x="2" y="2" />
              </svg>
            }
            to={
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8l3 3 7-7" />
              </svg>
            }
          />
        </button>
        <button type="button" aria-label="Copied">
          <IconSwap
            swapped
            from={
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <rect width="12" height="12" x="2" y="2" />
              </svg>
            }
            to={
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8l3 3 7-7" />
              </svg>
            }
          />
        </button>
      </div>
    );

    await expectNoA11yViolations(container);
  });
});
