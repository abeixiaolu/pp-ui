import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import { Button, type ButtonVariant } from "./button";

afterEach(() => {
  cleanup();
});

describe("Button", () => {
  it("renders label and handles click", () => {
    const onClick = vi.fn<() => void>();
    render(<Button onClick={onClick}>Save</Button>);

    const btn = screen.getByRole("button", { name: "Save" });
    expect(btn.dataset.variant).toBe("primary");
    expect(btn.dataset.size).toBe("md");

    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("inherits compact density from ConfigProvider", () => {
    render(
      <ConfigProvider density="compact">
        <Button>Compact</Button>
      </ConfigProvider>
    );

    expect(screen.getByRole("button", { name: "Compact" }).dataset.size).toBe("sm");
  });

  it("marks aria-busy and blocks click when loading", () => {
    const onClick = vi.fn<() => void>();
    render(
      <Button loading onClick={onClick}>
        Submitting
      </Button>
    );

    const btn = screen.getByRole("button", { name: "Submitting" });
    expect(btn.getAttribute("aria-busy")).toBe("true");
    expect(btn.hasAttribute("data-loading")).toBe(true);

    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("supports Base UI polymorphic render prop", () => {
    render(
      // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- Base UI render prop clones children ("Orders") into the anchor
      <Button nativeButton={false} render={<a href="/orders" />}>
        Orders
      </Button>
    );

    const link = screen.getByRole("button", { name: "Orders" });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/orders");
  });

  it("applies active state when active prop is true", () => {
    render(
      <Button variant="secondary" active>
        Filter
      </Button>
    );

    const btn = screen.getByRole("button", { name: "Filter" });
    expect(btn.hasAttribute("data-active")).toBe(true);
  });

  it("supports ghost variant", () => {
    render(<Button variant="ghost">More</Button>);

    const btn = screen.getByRole("button", { name: "More" });
    expect(btn.dataset.variant).toBe("ghost");
    expect(btn.className).toContain("bg-transparent");
  });

  it("renders shortcut keycaps on non-icon buttons and forwards aria-keyshortcuts", () => {
    const { rerender } = render(
      <Button variant="primary" shortcut="⌘K">
        Search
      </Button>
    );

    const primaryBtn = screen.getByRole("button", { name: "Search" });
    expect(primaryBtn.getAttribute("aria-keyshortcuts")).toBe("Meta+K");
    const primaryKbds = primaryBtn.querySelectorAll("kbd");
    expect(primaryKbds).toHaveLength(2);
    expect(primaryKbds[0]?.dataset.variant).toBe("inverse");

    rerender(
      <Button variant="ghost" shortcut={["Mod", "S"]} aria-keyshortcuts="Control+S">
        Save
      </Button>
    );
    const ghostBtn = screen.getByRole("button", { name: "Save" });
    expect(ghostBtn.getAttribute("aria-keyshortcuts")).toBe("Control+S");
    expect(ghostBtn.querySelector("kbd")?.dataset.variant).toBe("subtle");

    rerender(
      <Button size="icon-md" aria-label="Command palette" shortcut="⌘K">
        <svg viewBox="0 0 16 16" aria-hidden="true" />
      </Button>
    );
    const iconBtn = screen.getByRole("button", { name: "Command palette" });
    expect(iconBtn.getAttribute("aria-keyshortcuts")).toBe("Meta+K");
    expect(iconBtn.querySelector("kbd")).toBeNull();
  });

  it("renders button-surface for non-link variants and skips it for link", () => {
    const { rerender } = render(<Button variant="primary">Primary</Button>);
    expect(
      screen.getByRole("button", { name: "Primary" }).querySelector('[data-slot="button-surface"]')
    ).not.toBeNull();

    rerender(<Button variant="ghost">Ghost</Button>);
    expect(
      screen.getByRole("button", { name: "Ghost" }).querySelector('[data-slot="button-surface"]')
    ).not.toBeNull();

    rerender(<Button variant="link">Link</Button>);
    expect(
      screen.getByRole("button", { name: "Link" }).querySelector('[data-slot="button-surface"]')
    ).toBeNull();
  });

  it("keeps label in DOM and padding stable when loading without leadingIcon", () => {
    const { rerender } = render(<Button>Submit</Button>);
    const idle = screen.getByRole("button", { name: "Submit" });
    expect(idle.className).not.toContain("pl-5");
    expect(idle.className).not.toContain("pl-2.5");

    rerender(<Button loading>Submit</Button>);
    const loadingBtn = screen.getByRole("button", { name: "Submit" });
    expect(loadingBtn.className).not.toContain("pl-5");
    expect(loadingBtn.className).not.toContain("pl-2.5");

    const placeholder = loadingBtn.querySelector(".opacity-0");
    expect(placeholder).not.toBeNull();
    expect(placeholder?.textContent).toContain("Submit");
  });

  it("ignores empty shortcut values for kbd and aria-keyshortcuts", () => {
    const { rerender } = render(<Button shortcut={[]}>Empty array</Button>);
    const emptyArrayBtn = screen.getByRole("button", { name: "Empty array" });
    expect(emptyArrayBtn.querySelector("kbd")).toBeNull();
    expect(emptyArrayBtn.hasAttribute("aria-keyshortcuts")).toBe(false);

    rerender(<Button shortcut="">Empty string</Button>);
    const emptyStringBtn = screen.getByRole("button", { name: "Empty string" });
    expect(emptyStringBtn.querySelector("kbd")).toBeNull();
    expect(emptyStringBtn.hasAttribute("aria-keyshortcuts")).toBe(false);
  });

  describe("accessibility (axe)", () => {
    const variants: ButtonVariant[] = [
      "primary",
      "secondary",
      "dashed",
      "filled",
      "text",
      "ghost",
      "link",
      "destructive",
    ];

    it("has no violations across all button variants", async () => {
      const { container } = render(
        <div>
          {variants.map((variant) => (
            <Button key={variant} variant={variant}>
              {variant}
            </Button>
          ))}
        </div>
      );

      await expectNoA11yViolations(container);
    });

    it("has no violations in disabled and loading states", async () => {
      const { container } = render(
        <div>
          <Button disabled>Disabled action</Button>
          <Button loading>Submitting order</Button>
        </div>
      );

      await expectNoA11yViolations(container);
    });

    it("has no violations for icon-md button with aria-label", async () => {
      const { container } = render(
        <Button size="icon-md" aria-label="Search transactions">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="5" />
          </svg>
        </Button>
      );

      await expectNoA11yViolations(container);
    });
  });
});
