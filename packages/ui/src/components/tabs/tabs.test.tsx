import { createRef, useState } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import { Tabs, TabsList, TabsPanel, TabsTrigger } from "./tabs";

if (typeof window.PointerEvent !== "function") {
  window.PointerEvent = class extends MouseEvent {} as typeof PointerEvent;
}

afterEach(() => {
  cleanup();
});

describe("Tabs", () => {
  it("renders uncontrolled tabs and switches panels on click", () => {
    render(
      <Tabs defaultValue="overview" className="custom-tabs">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsPanel value="overview">Overview content</TabsPanel>
        <TabsPanel value="transactions">Transactions content</TabsPanel>
        <TabsPanel value="settings">Settings content</TabsPanel>
      </Tabs>
    );

    const overviewTab = screen.getByRole("tab", { name: "Overview" });
    const txTab = screen.getByRole("tab", { name: "Transactions" });

    expect(overviewTab.getAttribute("aria-selected")).toBe("true");
    expect(txTab.getAttribute("aria-selected")).toBe("false");
    expect(screen.getByText("Overview content")).toBeTruthy();
    expect(screen.queryByText("Transactions content")).toBeNull();

    fireEvent.click(txTab);

    expect(txTab.getAttribute("aria-selected")).toBe("true");
    expect(overviewTab.getAttribute("aria-selected")).toBe("false");
    expect(screen.getByText("Transactions content")).toBeTruthy();
    expect(screen.queryByText("Overview content")).toBeNull();
  });

  it("supports controlled value and onValueChange", () => {
    const onValueChange = vi.fn<(value: unknown, details: unknown) => void>();

    function ControlledTabs() {
      const [value, setValue] = useState<string>("first");
      return (
        <Tabs
          value={value}
          onValueChange={(nextValue, details) => {
            onValueChange(nextValue, details);
            if (typeof nextValue === "string") {
              setValue(nextValue);
            }
          }}
        >
          <TabsList>
            <TabsTrigger value="first">First</TabsTrigger>
            <TabsTrigger value="second">Second</TabsTrigger>
          </TabsList>
          <TabsPanel value="first">First panel</TabsPanel>
          <TabsPanel value="second">Second panel</TabsPanel>
        </Tabs>
      );
    }

    render(<ControlledTabs />);

    expect(screen.getByText("First panel")).toBeTruthy();
    fireEvent.click(screen.getByRole("tab", { name: "Second" }));
    expect(onValueChange).toHaveBeenCalledWith("second", expect.anything());
    expect(screen.getByText("Second panel")).toBeTruthy();
  });

  it("applies pill and line variant styles and data attributes", () => {
    const { container, rerender } = render(
      <Tabs defaultValue="a" variant="pill">
        <TabsList>
          <TabsTrigger value="a">Alpha</TabsTrigger>
          <TabsTrigger value="b">Beta</TabsTrigger>
        </TabsList>
        <TabsPanel value="a">Panel A</TabsPanel>
        <TabsPanel value="b">Panel B</TabsPanel>
      </Tabs>
    );

    const pillList = screen.getByRole("tablist");
    expect(pillList.dataset.variant).toBe("pill");
    expect(pillList.className).not.toContain("bg-fill-normal");
    const pillIndicator = container.querySelector("[data-slot='tabs-indicator']");
    expect(pillIndicator?.getAttribute("data-variant")).toBe("pill");
    expect(pillIndicator?.className).toContain("bg-fill-normal");

    rerender(
      <Tabs defaultValue="a" variant="line">
        <TabsList>
          <TabsTrigger value="a">Alpha</TabsTrigger>
          <TabsTrigger value="b">Beta</TabsTrigger>
        </TabsList>
        <TabsPanel value="a">Panel A</TabsPanel>
        <TabsPanel value="b">Panel B</TabsPanel>
      </Tabs>
    );

    const lineList = screen.getByRole("tablist");
    expect(lineList.dataset.variant).toBe("line");
    expect(lineList.className).toContain("border-separate-line");
    const lineIndicator = container.querySelector("[data-slot='tabs-indicator']");
    expect(lineIndicator?.getAttribute("data-variant")).toBe("line");
    expect(lineIndicator?.className).toContain("bg-primary");
    expect(lineIndicator?.className).toContain("h-0.5");
  });

  it("inherits compact density from ConfigProvider and respects explicit size", () => {
    render(
      <ConfigProvider density="compact">
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">Compact Tab</TabsTrigger>
          </TabsList>
          <TabsPanel value="a">Compact content</TabsPanel>
        </Tabs>
        <Tabs defaultValue="b" size="lg">
          <TabsList>
            <TabsTrigger value="b">Large Tab</TabsTrigger>
          </TabsList>
          <TabsPanel value="b">Large content</TabsPanel>
        </Tabs>
      </ConfigProvider>
    );

    expect(screen.getByRole("tab", { name: "Compact Tab" }).dataset.size).toBe("sm");
    expect(screen.getByRole("tab", { name: "Large Tab" }).dataset.size).toBe("lg");
  });

  it("does not activate disabled tabs", () => {
    const onValueChange = vi.fn<(value: unknown, details: unknown) => void>();
    render(
      <Tabs defaultValue="active" onValueChange={onValueChange}>
        <TabsList>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="locked" disabled>
            Locked
          </TabsTrigger>
        </TabsList>
        <TabsPanel value="active">Active panel</TabsPanel>
        <TabsPanel value="locked">Locked panel</TabsPanel>
      </Tabs>
    );

    const lockedTab = screen.getByRole("tab", { name: "Locked" });
    expect(lockedTab.hasAttribute("data-disabled")).toBe(true);
    fireEvent.click(lockedTab);

    expect(onValueChange).not.toHaveBeenCalled();
    expect(lockedTab.getAttribute("aria-selected")).toBe("false");
    expect(screen.getByText("Active panel")).toBeTruthy();
  });

  it("supports keyboard navigation between tabs", async () => {
    render(
      <Tabs defaultValue="one">
        <TabsList activateOnFocus>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
          <TabsTrigger value="three">Three</TabsTrigger>
        </TabsList>
        <TabsPanel value="one">Panel One</TabsPanel>
        <TabsPanel value="two">Panel Two</TabsPanel>
        <TabsPanel value="three">Panel Three</TabsPanel>
      </Tabs>
    );

    const tabOne = screen.getByRole("tab", { name: "One" });
    const tabTwo = screen.getByRole("tab", { name: "Two" });

    act(() => {
      tabOne.focus();
    });
    fireEvent.keyDown(tabOne, { key: "ArrowRight" });

    await waitFor(() => {
      expect(tabTwo.getAttribute("aria-selected")).toBe("true");
      expect(tabTwo.getAttribute("tabindex")).toBe("0");
      expect(screen.getByText("Panel Two")).toBeTruthy();
    });
  });

  it("renders leading icon, ghost-span label wrapper, and forwards refs", () => {
    const rootRef = createRef<HTMLDivElement>();
    const listRef = createRef<HTMLDivElement>();
    const triggerRef = createRef<HTMLElement>();
    const panelRef = createRef<HTMLDivElement>();

    render(
      <Tabs ref={rootRef} defaultValue="wallet" orientation="vertical">
        <TabsList ref={listRef}>
          <TabsTrigger ref={triggerRef} value="wallet" icon={<svg data-testid="wallet-icon" />}>
            Wallet
          </TabsTrigger>
        </TabsList>
        <TabsPanel ref={panelRef} value="wallet">
          Wallet panel
        </TabsPanel>
      </Tabs>
    );

    expect(rootRef.current).toBeInstanceOf(HTMLDivElement);
    expect(listRef.current).toBeInstanceOf(HTMLDivElement);
    expect(triggerRef.current).toBeInstanceOf(HTMLElement);
    expect(panelRef.current).toBeInstanceOf(HTMLDivElement);
    expect(rootRef.current?.dataset.orientation).toBe("vertical");
    expect(screen.getByTestId("wallet-icon")).toBeTruthy();

    const ghostSpan = triggerRef.current?.querySelector("span.invisible.font-medium");
    expect(ghostSpan?.textContent).toBe("Wallet");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <div>
        <Tabs defaultValue="overview" variant="pill">
          <TabsList aria-label="Account sections">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="settlement">Settlement</TabsTrigger>
            <TabsTrigger value="audit" disabled>
              Audit
            </TabsTrigger>
          </TabsList>
          <TabsPanel value="overview">Overview details</TabsPanel>
          <TabsPanel value="settlement">Settlement details</TabsPanel>
          <TabsPanel value="audit">Audit details</TabsPanel>
        </Tabs>

        <Tabs defaultValue="daily" variant="line">
          <TabsList aria-label="Report periods">
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>
          <TabsPanel value="daily">Daily report</TabsPanel>
          <TabsPanel value="monthly">Monthly report</TabsPanel>
        </Tabs>
      </div>
    );

    await expectNoA11yViolations(container);
  });
});
