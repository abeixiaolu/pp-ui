import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import { Button, type ButtonVariant } from "./button";

window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => undefined,
  removeListener: () => undefined,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  dispatchEvent: () => false,
})) as typeof window.matchMedia;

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
    expect(btn.className).toContain("data-loading:opacity-65");

    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders click wave on bordered variants and skips unbordered", () => {
    const { unmount } = render(<Button>Wave</Button>);
    const btn = screen.getByRole("button", { name: "Wave" });
    fireEvent.click(btn);
    expect(btn.querySelector('[data-slot="button-wave"]')).not.toBeNull();
    unmount();

    const { unmount: unmountLink } = render(
      <Button variant="link" wave>
        Link
      </Button>
    );
    const linkBtn = screen.getByRole("button", { name: "Link" });
    fireEvent.click(linkBtn);
    expect(linkBtn.querySelector('[data-slot="button-wave"]')).toBeNull();
    unmountLink();

    render(<Button wave={false}>No wave</Button>);
    const plain = screen.getByRole("button", { name: "No wave" });
    fireEvent.click(plain);
    expect(plain.querySelector('[data-slot="button-wave"]')).toBeNull();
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

  it("renders spinner in leading icon position when loading with leadingIcon", () => {
    const { rerender } = render(
      <Button leadingIcon={<svg data-testid="user-icon" viewBox="0 0 16 16" />}>Save</Button>
    );
    const idle = screen.getByRole("button", { name: "Save" });
    const idleIcon = screen.getByTestId("user-icon");
    expect(idleIcon).toBeDefined();
    expect(idleIcon.closest("[data-slot='from']")?.className).toContain("opacity-100");

    rerender(
      <Button loading leadingIcon={<svg data-testid="user-icon" viewBox="0 0 16 16" />}>
        Save
      </Button>
    );
    const loadingBtn = screen.getByRole("button", { name: "Save" });
    expect(loadingBtn.textContent).toContain("Save");
    const spinner = loadingBtn.querySelector("svg[aria-hidden='true']");
    expect(spinner).not.toBeNull();
    expect(spinner?.getAttribute("viewBox")).toBe("0 0 16 16");
    expect(spinner?.closest("[data-slot='to']")?.className).toContain("opacity-100");
  });

  it("renders spinner before text when loading without leadingIcon", () => {
    const { rerender } = render(<Button>Submit</Button>);
    const idle = screen.getByRole("button", { name: "Submit" });
    expect(idle.querySelector("svg")).toBeNull();

    rerender(<Button loading>Submit</Button>);
    const loadingBtn = screen.getByRole("button", { name: "Submit" });
    expect(loadingBtn.textContent).toContain("Submit");
    const spinner = loadingBtn.querySelector("svg[aria-hidden='true']");
    expect(spinner).not.toBeNull();
  });

  it("animates loading icon enter for text-only button", () => {
    const { rerender } = render(<Button>Submit</Button>);
    const idle = screen.getByRole("button", { name: "Submit" });
    expect(idle.querySelector(".pp-button-loading-enter")).toBeNull();

    rerender(<Button loading>Submit</Button>);
    const loadingBtn = screen.getByRole("button", { name: "Submit" });
    expect(loadingBtn.querySelector(".pp-button-loading-enter")).not.toBeNull();
    expect(loadingBtn.className).toContain("data-loading:opacity-65");
  });

  it("renders icon-only button spinner with correct size", () => {
    const { rerender } = render(
      <Button size="icon-md" aria-label="Delete">
        <svg data-testid="trash-icon" viewBox="0 0 16 16" />
      </Button>
    );
    const idle = screen.getByRole("button", { name: "Delete" });
    expect(screen.getByTestId("trash-icon")).toBeDefined();

    rerender(
      <Button size="icon-md" loading aria-label="Delete">
        <svg data-testid="trash-icon" viewBox="0 0 16 16" />
      </Button>
    );
    const loadingBtn = screen.getByRole("button", { name: "Delete" });
    const spinner = loadingBtn.querySelector("svg[aria-hidden='true']");
    expect(spinner).not.toBeNull();
    expect(spinner?.getAttribute("width")).toBe("16");
  });

  it("renders spinner with size matching button size for all variants", () => {
    const { rerender } = render(
      <Button size="xl" loading>
        Extra Large
      </Button>
    );
    let btn = screen.getByRole("button", { name: "Extra Large" });
    let spinner = btn.querySelector("svg[aria-hidden='true']");
    expect(spinner?.getAttribute("width")).toBe("16");

    rerender(
      <Button size="lg" loading>
        Large
      </Button>
    );
    btn = screen.getByRole("button", { name: "Large" });
    spinner = btn.querySelector("svg[aria-hidden='true']");
    expect(spinner?.getAttribute("width")).toBe("16");

    rerender(
      <Button size="md" loading>
        Medium
      </Button>
    );
    btn = screen.getByRole("button", { name: "Medium" });
    spinner = btn.querySelector("svg[aria-hidden='true']");
    expect(spinner?.getAttribute("width")).toBe("16");

    rerender(
      <Button size="sm" loading>
        Small
      </Button>
    );
    btn = screen.getByRole("button", { name: "Small" });
    spinner = btn.querySelector("svg[aria-hidden='true']");
    expect(spinner?.getAttribute("width")).toBe("12");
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

  it("stretches to full width when block is set", () => {
    render(<Button block>Full width</Button>);
    const btn = screen.getByRole("button", { name: "Full width" });
    expect(btn.hasAttribute("data-block")).toBe(true);
    expect(btn.className).toContain("w-full");
  });

  it("inserts a space between two Chinese characters by default", () => {
    const { rerender } = render(<Button>确定</Button>);
    expect(screen.getByRole("button", { name: "确 定" }).textContent).toContain("确 定");

    rerender(<Button autoInsertSpace={false}>确定</Button>);
    expect(screen.getByRole("button", { name: "确定" }).textContent).toContain("确定");
    expect(screen.getByRole("button", { name: "确定" }).textContent).not.toContain("确 定");

    rerender(<Button variant="link">确定</Button>);
    expect(screen.getByRole("button", { name: "确定" }).textContent).not.toContain("确 定");
  });

  it("defers loading visuals until delay elapses", async () => {
    vi.useFakeTimers();
    try {
      const onClick = vi.fn<() => void>();
      render(
        <Button loading={{ delay: 200 }} onClick={onClick}>
          Delayed
        </Button>
      );

      const idle = screen.getByRole("button", { name: "Delayed" });
      expect(idle.hasAttribute("data-loading")).toBe(false);
      expect(idle.getAttribute("aria-busy")).toBeNull();
      fireEvent.click(idle);
      expect(onClick).toHaveBeenCalledTimes(1);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(200);
      });

      const loadingBtn = screen.getByRole("button", { name: "Delayed" });
      expect(loadingBtn.hasAttribute("data-loading")).toBe(true);
      expect(loadingBtn.getAttribute("aria-busy")).toBe("true");
    } finally {
      vi.useRealTimers();
    }
  });

  it("supports custom loading icon", () => {
    render(
      <Button loading={{ icon: <svg data-testid="custom-spinner" viewBox="0 0 16 16" /> }}>
        Custom
      </Button>
    );
    expect(screen.getByTestId("custom-spinner")).toBeDefined();
    expect(screen.getByRole("button", { name: "Custom" }).hasAttribute("data-loading")).toBe(
      true
    );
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
