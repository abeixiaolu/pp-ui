import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { enUS, zhCN } from "../../config/locales";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  CommandMenu,
  CommandMenuDialog,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
} from "./index";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent: () => false,
})) as typeof window.matchMedia;
Element.prototype.getAnimations ??= (() => []) as typeof Element.prototype.getAnimations;

if (typeof window.PointerEvent !== "function") {
  window.PointerEvent = class extends MouseEvent {} as typeof PointerEvent;
}

afterEach(() => {
  cleanup();
});

function FilterableMenu() {
  const [query, setQuery] = useState("");
  const items = ["Settlement", "Refund"].filter((label) =>
    label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <ConfigProvider locale={zhCN}>
      <CommandMenu>
        <CommandMenuInput
          value={query}
          onValueChange={setQuery}
          trailing={<span data-testid="trailing-badge">Beta</span>}
        />
        <CommandMenuList>
          {items.length === 0 ? (
            <CommandMenuEmpty />
          ) : (
            items.map((label) => <CommandMenuItem key={label}>{label}</CommandMenuItem>)
          )}
        </CommandMenuList>
      </CommandMenu>
    </ConfigProvider>
  );
}

describe("CommandMenu", () => {
  it("supports keyboard navigation with ArrowDown, ArrowUp, Home, End, and Enter selection", () => {
    const onFirst = vi.fn<() => void>();
    const onSecond = vi.fn<() => void>();
    const onThird = vi.fn<() => void>();

    render(
      <CommandMenu>
        <CommandMenuInput />
        <CommandMenuList>
          <CommandMenuGroup heading="Actions">
            <CommandMenuItem onSelect={onFirst} shortcut="⌘1">
              Create Payment
            </CommandMenuItem>
            <CommandMenuItem onSelect={onSecond} shortcut="⌘2">
              Export Settlement
            </CommandMenuItem>
            <CommandMenuItem onSelect={onThird} shortcut="⌘3">
              Open Settings
            </CommandMenuItem>
          </CommandMenuGroup>
        </CommandMenuList>
      </CommandMenu>
    );

    const input = screen.getByRole("combobox");
    const options = screen.getAllByRole("option");

    expect(options[0]?.getAttribute("data-active")).toBe("");
    expect(options[0]?.getAttribute("aria-selected")).toBe("true");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options[1]?.getAttribute("data-active")).toBe("");

    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSecond).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(input, { key: "End" });
    expect(options[2]?.getAttribute("data-active")).toBe("");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options[0]?.getAttribute("data-active")).toBe("");

    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(options[2]?.getAttribute("data-active")).toBe("");

    fireEvent.keyDown(input, { key: "Home" });
    expect(options[0]?.getAttribute("data-active")).toBe("");

    fireEvent.keyDown(input, { key: "Enter" });
    expect(onFirst).toHaveBeenCalledTimes(1);
    expect(onThird).not.toHaveBeenCalled();
  });

  it("respects loop={false} at list boundaries", () => {
    render(
      <CommandMenu loop={false}>
        <CommandMenuInput />
        <CommandMenuList>
          <CommandMenuItem>Alpha</CommandMenuItem>
          <CommandMenuItem>Beta</CommandMenuItem>
        </CommandMenuList>
      </CommandMenu>
    );

    const input = screen.getByRole("combobox");
    const options = screen.getAllByRole("option");

    expect(options[0]?.getAttribute("data-active")).toBe("");
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(options[0]?.getAttribute("data-active")).toBe("");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options[1]?.getAttribute("data-active")).toBe("");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options[1]?.getAttribute("data-active")).toBe("");
  });

  it("skips disabled items during keyboard navigation and ignores clicks on disabled items", () => {
    const onDisabled = vi.fn<() => void>();
    const onThird = vi.fn<() => void>();

    render(
      <CommandMenu>
        <CommandMenuInput />
        <CommandMenuList>
          <CommandMenuItem>First</CommandMenuItem>
          <CommandMenuItem disabled onSelect={onDisabled}>
            Disabled Action
          </CommandMenuItem>
          <CommandMenuItem onSelect={onThird}>Third</CommandMenuItem>
        </CommandMenuList>
      </CommandMenu>
    );

    const input = screen.getByRole("combobox");
    const options = screen.getAllByRole("option");

    expect(options[0]?.getAttribute("data-active")).toBe("");
    expect(options[1]?.getAttribute("aria-disabled")).toBe("true");

    fireEvent.click(options[1]!);
    expect(onDisabled).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options[2]?.getAttribute("data-active")).toBe("");

    fireEvent.keyDown(input, { key: "Enter" });
    expect(onThird).toHaveBeenCalledTimes(1);
  });

  it("renders localized default placeholder and empty state, and preserves list height when empty", () => {
    const { container } = render(<FilterableMenu />);
    const input = screen.getByRole("combobox");
    expect(input.getAttribute("placeholder")).toBe(zhCN.common.searchPlaceholder);
    expect(screen.getByTestId("trailing-badge")).toBeTruthy();

    const listContent = container.querySelector<HTMLElement>(
      '[data-slot="command-menu-list-content"]'
    );
    expect(listContent).toBeTruthy();

    vi.spyOn(listContent!, "getBoundingClientRect").mockReturnValue({
      width: 480,
      height: 180,
      top: 0,
      left: 0,
      right: 480,
      bottom: 180,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.change(input, { target: { value: "Settlement" } });
    fireEvent.change(input, { target: { value: "zzzzzz" } });

    expect(screen.getByText(zhCN.common.empty)).toBeTruthy();
    expect(listContent!.style.minHeight).toBe("180px");
  });

  it("uses English locale defaults when configured with enUS", () => {
    render(
      <ConfigProvider locale={enUS}>
        <CommandMenu>
          <CommandMenuInput />
          <CommandMenuList>
            <CommandMenuEmpty />
          </CommandMenuList>
        </CommandMenu>
      </ConfigProvider>
    );

    const input = screen.getByRole("combobox");
    expect(input.getAttribute("placeholder")).toBe(enUS.common.searchPlaceholder);
    expect(screen.getByText(enUS.common.empty)).toBeTruthy();
  });

  it("supports controlled CommandMenuDialog open and close", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();

    function ControlledDialog() {
      const [open, setOpen] = useState(false);

      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Launch Command Menu
          </button>
          <CommandMenuDialog
            open={open}
            onOpenChange={(next) => {
              onOpenChange(next);
              setOpen(next);
            }}
          >
            <CommandMenu>
              <CommandMenuInput />
              <CommandMenuList>
                <CommandMenuItem onSelect={() => setOpen(false)}>Quick Action</CommandMenuItem>
              </CommandMenuList>
              <CommandMenuFooter>
                <span>Select</span>
              </CommandMenuFooter>
            </CommandMenu>
          </CommandMenuDialog>
        </>
      );
    }

    render(<ControlledDialog />);

    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Launch Command Menu" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByRole("option", { name: "Quick Action" })).toBeTruthy();

    fireEvent.click(screen.getByRole("option", { name: "Quick Action" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  it("has no accessibility violations in inline and dialog modes", async () => {
    const { container } = render(
      <CommandMenu>
        <CommandMenuInput placeholder="Search commands…" />
        <CommandMenuList label="Commands">
          <CommandMenuGroup heading="Navigation">
            <CommandMenuItem description="View overview metrics" shortcut="⌘D">
              Dashboard
            </CommandMenuItem>
            <CommandMenuItem description="Manage API keys" badge={<span>New</span>} shortcut="⌘K">
              Developers
            </CommandMenuItem>
          </CommandMenuGroup>
        </CommandMenuList>
        <CommandMenuFooter>
          <span>Use arrow keys to navigate</span>
        </CommandMenuFooter>
      </CommandMenu>
    );

    await expectNoA11yViolations(container);

    cleanup();

    render(
      <CommandMenuDialog defaultOpen label="Command Palette">
        <CommandMenu>
          <CommandMenuInput placeholder="Type a command…" />
          <CommandMenuList label="Commands">
            <CommandMenuEmpty />
          </CommandMenuList>
        </CommandMenu>
      </CommandMenuDialog>
    );

    await expectNoA11yViolations(document.body);
  });
});
