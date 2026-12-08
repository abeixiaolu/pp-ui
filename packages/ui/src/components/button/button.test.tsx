import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { Button } from "./button";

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
});
