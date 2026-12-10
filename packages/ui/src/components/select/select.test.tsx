import { createRef, useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { enUS } from "../../config/locales";
import { expectNoA11yViolations } from "../../test/a11y";
import { Select, type SelectOption, type SelectOptionItem, type SelectValue } from "./select";

const CURRENCIES: SelectOption[] = [
  { value: "NGN", label: "NGN", description: "Nigerian Naira" },
  { value: "GHS", label: "GHS", description: "Ghanaian Cedi" },
  { value: "TZS", label: "TZS", description: "Tanzanian Shilling" },
  { value: "KES", label: "KES", description: "Kenyan Shilling" },
  { value: "UGX", label: "UGX", description: "Ugandan Shilling", disabled: true },
];

const GROUPED_OPTIONS: SelectOptionItem[] = [
  {
    label: "Africa",
    options: [
      { value: "NGN", label: "NGN" },
      { value: "GHS", label: "GHS" },
    ],
  },
  {
    label: "Asia",
    options: [
      { value: "CNY", label: "CNY" },
      { value: "HKD", label: "HKD" },
    ],
  },
];

function ControlledDemo() {
  const [val, setVal] = useState<SelectValue>("NGN");
  return <Select aria-label="Currency" options={CURRENCIES} value={val} onValueChange={setVal} />;
}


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
Element.prototype.getAnimations ??= function getAnimations() {
  return [];
};
(globalThis as any).BASE_UI_ANIMATIONS_DISABLED = true;


afterEach(() => {
  cleanup();
});

describe("Select", () => {
  it("renders with locale placeholder, default size, className, and forwards ref", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Select ref={ref} aria-label="Currency" options={CURRENCIES} className="custom-select" />
    );

    const trigger = screen.getByRole("combobox", { name: "Currency" });
    const root = trigger.closest("[data-slot='select']");
    expect(ref.current).toBe(trigger);
    expect(root?.getAttribute("data-size")).toBe("md");
    expect(root?.getAttribute("data-variant")).toBe("outline");
    expect(root?.className).toContain("custom-select");
    expect(trigger.textContent).toBe("请选择");
  });

  it("uses English locale and inherits compact density from ConfigProvider", () => {
    render(
      <ConfigProvider locale={enUS} density="compact">
        <Select aria-label="Currency" options={CURRENCIES} />
      </ConfigProvider>
    );

    const trigger = screen.getByRole("combobox", { name: "Currency" });
    const root = trigger.closest("[data-slot='select']");
    expect(trigger.textContent).toBe("Please select");
    expect(root?.getAttribute("data-size")).toBe("sm");
  });

  it("opens dropdown, selects an option, and closes in single mode", () => {
    const onValueChange = vi.fn<(value: SelectValue) => void>();
    render(
      <Select
        aria-label="Currency"
        options={CURRENCIES}
        placeholder="Please select"
        onValueChange={onValueChange}
      />
    );

    const trigger = screen.getByRole("combobox", { name: "Currency" });
    fireEvent.click(trigger);

    expect(screen.getByRole("listbox", { name: "Currency" })).toBeTruthy();
    fireEvent.click(screen.getByRole("option", { name: /GHS/ }));

    expect(onValueChange).toHaveBeenCalledWith("GHS");
    expect(trigger.textContent).toBe("GHS");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("opens when clicking trigger chrome near the border outside the combobox button", () => {
    render(<Select aria-label="Currency" options={CURRENCIES} />);

    const trigger = screen.getByRole("combobox", { name: "Currency" });
    const root = trigger.closest("[data-slot='select']");
    expect(root).toBeTruthy();
    fireEvent.click(root as HTMLElement);

    expect(screen.getByRole("listbox", { name: "Currency" })).toBeTruthy();
  });

  it("toggles closed when clicking the trigger again while open", () => {
    render(<Select aria-label="Currency" options={CURRENCIES} />);

    const trigger = screen.getByRole("combobox", { name: "Currency" });
    fireEvent.click(trigger);
    expect(screen.getByRole("listbox", { name: "Currency" })).toBeTruthy();
    expect(document.querySelector("[data-slot='popup-shield']")).toBeTruthy();

    fireEvent.click(trigger);
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(document.querySelector("[data-slot='popup-shield']")).toBeNull();
  });

  it("keeps selected option rows transparent so selection fills can merge behind them", () => {
    render(
      <Select
        aria-label="Currencies"
        multiple
        options={CURRENCIES}
        defaultValue={["NGN", "GHS"]}
        defaultOpen
      />
    );

    const ngn = screen.getByRole("option", { name: /NGN/ });
    expect(ngn.className).toContain("data-selected:text-primary");
    expect(ngn.className).not.toContain("data-selected:bg-primary-bg");
    expect(ngn.className).not.toContain("bg-primary-bg");
  });

  it("supports controlled value updates", () => {
    render(<ControlledDemo />);
    const trigger = screen.getByRole("combobox", { name: "Currency" });
    expect(trigger.textContent).toBe("NGN");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("option", { name: /KES/ }));
    expect(trigger.textContent).toBe("KES");
  });

  it("prevents selecting disabled options and blocks interaction when disabled", () => {
    const onValueChange = vi.fn<(value: SelectValue) => void>();
    const { rerender } = render(
      <Select aria-label="Currency" options={CURRENCIES} onValueChange={onValueChange} />
    );

    fireEvent.click(screen.getByRole("combobox", { name: "Currency" }));
    const disabledOption = screen.getByRole("option", { name: /UGX/ });
    expect(disabledOption.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(disabledOption);
    expect(onValueChange).not.toHaveBeenCalled();

    rerender(
      <Select
        aria-label="Currency"
        options={CURRENCIES}
        defaultValue="NGN"
        disabled
        onValueChange={onValueChange}
      />
    );
    const trigger = screen.getByRole("combobox", { name: "Currency" });
    expect((trigger as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
  });

  it("clears selected value when clicking the clear button", () => {
    const onValueChange = vi.fn<(value: SelectValue) => void>();
    render(
      <Select
        aria-label="Currency"
        options={CURRENCIES}
        defaultValue="NGN"
        onValueChange={onValueChange}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "清空" }));
    expect(onValueChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole("combobox", { name: "Currency" }).textContent).toBe("请选择");
  });

  it("supports multiple selection, tag removal, maxTagCount, maxCount, and select-all", () => {
    const onValueChange = vi.fn<(value: SelectValue) => void>();
    render(
      <Select
        aria-label="Currencies"
        multiple
        showSelectAll
        maxTagCount={2}
        maxCount={3}
        options={CURRENCIES}
        defaultValue={["NGN", "GHS", "TZS"]}
        onValueChange={onValueChange}
      />
    );

    expect(screen.getByText("+1")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "移除 NGN" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["GHS", "TZS"]);

    fireEvent.click(screen.getByRole("combobox", { name: "Currencies" }));
    fireEvent.click(screen.getByRole("button", { name: "全选" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["GHS", "TZS", "NGN"]);

    fireEvent.click(screen.getByRole("button", { name: "清空已选" }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("filters options locally when searchable and supports remote search", () => {
    const onSearchChange = vi.fn<(query: string) => void>();
    const { rerender } = render(
      <Select
        aria-label="Currency"
        searchable
        searchPlaceholder="Search currency"
        options={CURRENCIES}
        onSearchChange={onSearchChange}
      />
    );

    fireEvent.click(screen.getByRole("combobox", { name: "Currency" }));
    const searchInput = screen.getByPlaceholderText("Search currency");
    fireEvent.change(searchInput, { target: { value: "Cedi" } });

    expect(onSearchChange).toHaveBeenCalledWith("Cedi");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option", { name: /GHS/ })).toBeTruthy();

    rerender(
      <Select aria-label="Currency" searchable loading filterOption={false} options={[]} open />
    );
    expect(screen.getByText("加载中…")).toBeTruthy();
  });

  it("renders grouped options and header/footer slots", () => {
    render(
      <Select
        aria-label="Currency"
        options={GROUPED_OPTIONS}
        dropdownHeader={<span>Header slot</span>}
        dropdownFooter={<span>Footer slot</span>}
        defaultOpen
      />
    );

    expect(screen.getByText("Africa")).toBeTruthy();
    expect(screen.getByText("Asia")).toBeTruthy();
    expect(screen.getByText("Header slot")).toBeTruthy();
    expect(screen.getByText("Footer slot")).toBeTruthy();
  });

  it("supports keyboard navigation to open and close the popup", () => {
    render(<Select aria-label="Currency" options={CURRENCIES} />);

    const trigger = screen.getByRole("combobox", { name: "Currency" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(screen.getByRole("listbox", { name: "Currency" })).toBeTruthy();

    fireEvent.keyDown(document.activeElement ?? trigger, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("supports borderless variant with data-variant attribute", () => {
    render(<Select aria-label="Currency" options={CURRENCIES} variant="borderless" />);

    const trigger = screen.getByRole("combobox", { name: "Currency" });
    const root = trigger.closest("[data-slot='select']");
    expect(root?.getAttribute("data-variant")).toBe("borderless");
    expect(root?.className).toContain("border-transparent");
    expect(root?.className).toContain("bg-transparent");
    expect(root?.className).toContain("w-auto");
    expect(root?.className).toContain("hover:bg-fill-hover");
    expect(root?.className).toContain("data-open:bg-fill-active");
    expect(root?.className).not.toContain("border-edge-normal");
  });

  it("has no accessibility violations in closed, open, and multiple states", async () => {
    const { container, rerender } = render(
      <Select aria-label="Currency" options={CURRENCIES} defaultValue="NGN" />
    );
    await expectNoA11yViolations(container);

    rerender(
      <Select
        aria-label="Currencies"
        multiple
        searchable
        options={GROUPED_OPTIONS}
        defaultValue={["NGN", "CNY"]}
        open
      />
    );
    await expectNoA11yViolations(container);
    const popup = document.querySelector<HTMLElement>("[data-slot='select-popup']");
    expect(popup).toBeTruthy();
    if (popup) {
      await expectNoA11yViolations(popup);
    }
  });

  it("hides selected options when hideSelected is enabled in multiple mode", () => {
    render(
      <Select
        aria-label="Currencies"
        multiple
        hideSelected
        options={CURRENCIES}
        defaultValue={["NGN", "GHS"]}
        defaultOpen
      />
    );

    expect(screen.queryByRole("option", { name: /NGN/ })).toBeNull();
    expect(screen.queryByRole("option", { name: /GHS/ })).toBeNull();
    expect(screen.getByRole("option", { name: /TZS/ })).toBeTruthy();
  });

  it("keeps unknown selected values when options have not loaded yet", () => {
    render(
      <Select aria-label="Currency" options={[]} value="REMOTE" allowClear={false} />
    );
    expect(screen.getByRole("combobox", { name: "Currency" }).textContent).toBe("REMOTE");
  });

  it("offers an onCreate row when search has no exact label match", () => {
    const onCreate = vi.fn<(query: string) => { value: string; label: string }>(() => ({
      value: "NEW",
      label: "New Coin",
    }));
    const onValueChange = vi.fn<(value: SelectValue) => void>();
    render(
      <Select
        aria-label="Currency"
        searchable
        options={CURRENCIES}
        onCreate={onCreate}
        onValueChange={onValueChange}
        defaultOpen
      />
    );

    fireEvent.change(screen.getByPlaceholderText("搜索…"), { target: { value: "New Coin" } });
    const createOption = screen.getByRole("option", { name: /New Coin/ });
    expect(createOption).toBeTruthy();
    fireEvent.click(createOption);
    expect(onCreate).toHaveBeenCalledWith("New Coin");
    expect(onValueChange).toHaveBeenCalledWith("NEW");
  });

  it("passes positioner placement props through to the popup", () => {
    render(
      <Select aria-label="Currency" options={CURRENCIES} side="top" align="end" defaultOpen />
    );
    expect(screen.getByRole("listbox", { name: "Currency" })).toBeTruthy();
  });

  it("announces empty and loading states to assistive tech", () => {
    const { rerender } = render(
      <Select aria-label="Currency" options={[]} open emptyContent="Nothing here" />
    );
    const empty = document.querySelector('[data-slot="select-empty"]');
    expect(empty?.textContent).toContain("Nothing here");

    rerender(<Select aria-label="Currency" options={[]} open loading />);
    const loading = document.querySelector('[data-slot="select-loading"]');
    expect(loading?.textContent).toContain("加载中");
  });

  it("forwards Base UI highlighted state into renderOption", () => {
    const renderOption = vi.fn((option: SelectOption, state: { highlighted: boolean }) => (
      <span data-testid={"opt-" + option.value} data-highlighted={state.highlighted ? "true" : "false"}>
        {option.label}
      </span>
    ));
    render(
      <Select aria-label="Currency" options={CURRENCIES} renderOption={renderOption} defaultOpen />
    );
    expect(renderOption).toHaveBeenCalled();
    const firstCallState = renderOption.mock.calls[0]?.[1];
    expect(firstCallState).toEqual(expect.objectContaining({ highlighted: expect.any(Boolean) }));
  });

  it("sizes the dropdown to option content when dropdownMatchTriggerWidth is false", () => {
    render(
      <Select
        aria-label="Currency"
        options={CURRENCIES}
        dropdownMatchTriggerWidth={false}
        align="end"
        defaultOpen
      />
    );
    const popup = document.querySelector('[data-slot="select-popup"]');
    expect(popup?.className).toContain("w-max");
    expect(popup?.className).toContain("min-w-(--anchor-width)");
    expect(popup?.className).toContain("max-w-(--available-width)");
    const label = screen.getByRole("option", { name: /NGN/ }).querySelector("span.whitespace-nowrap");
    expect(label).toBeTruthy();
  });

  it("keeps the dropdown matched to the trigger width by default", () => {
    render(<Select aria-label="Currency" options={CURRENCIES} defaultOpen />);
    const popup = document.querySelector('[data-slot="select-popup"]');
    expect(popup?.className).toContain("w-(--anchor-width)");
    expect(popup?.className).not.toContain("w-max");
    const option = screen.getByRole("option", { name: /NGN/ });
    expect(option.querySelector(".truncate")).toBeTruthy();
  });


  it("uses ScrollArea inside the popup", () => {
    render(<Select aria-label="Currency" options={CURRENCIES} defaultOpen />);
    expect(document.querySelector('[data-slot="select-scroll"]')).toBeTruthy();
    expect(document.querySelector('[data-slot="scroll-area"]')).toBeTruthy();
    expect(document.querySelector('[data-slot="select-list"]')).toBeTruthy();
  });

  it("renders a load-more sentinel when hasMore is true", () => {
    const onLoadMore = vi.fn();
    render(
      <Select
        aria-label="Currency"
        options={CURRENCIES}
        hasMore
        loadingMore
        onLoadMore={onLoadMore}
        defaultOpen
      />
    );
    const sentinel = document.querySelector('[data-slot="select-load-more"]');
    expect(sentinel).toBeTruthy();
    expect(sentinel?.textContent).toContain("加载中");
  });

});
