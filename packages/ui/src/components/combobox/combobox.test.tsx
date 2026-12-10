import { createRef, useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { enUS } from "../../config/locales";
import { Combobox, type ComboboxOption, type ComboboxValue } from "./combobox";

const CURRENCIES: ComboboxOption[] = [
  { value: "NGN", label: "NGN", description: "Nigerian Naira" },
  { value: "GHS", label: "GHS", description: "Ghanaian Cedi" },
  { value: "TZS", label: "TZS", description: "Tanzanian Shilling" },
  { value: "KES", label: "KES", description: "Kenyan Shilling" },
  { value: "UGX", label: "UGX", description: "Ugandan Shilling", disabled: true },
];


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

describe("Combobox", () => {
  it("renders an input field as the combobox and opens the list on focus", () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Combobox
        ref={ref}
        aria-label="Currency"
        options={CURRENCIES}
        className="custom-combobox"
        placeholder="Search currency"
      />
    );

    const input = screen.getByRole("combobox", { name: "Currency" });
    expect(ref.current).toBe(input);
    expect(input.tagName).toBe("INPUT");
    const root = input.closest("[data-slot='combobox']");
    expect(root?.className).toContain("custom-combobox");
    expect(root?.getAttribute("data-size")).toBe("md");

    fireEvent.mouseDown(input);
    fireEvent.click(input);
    expect(screen.getByRole("listbox", { name: "Currency" })).toBeTruthy();
    expect(document.querySelector('[data-slot="combobox-popup"]')).toBeTruthy();
    expect(document.querySelector('[data-slot="combobox-scroll"]')).toBeTruthy();
    expect(document.querySelector('[data-slot="select-search"]')).toBeNull();
  });

  it("filters locally as the user types in the field", () => {
    render(<Combobox aria-label="Currency" options={CURRENCIES} defaultOpen />);
    const input = screen.getByRole("combobox", { name: "Currency" });
    fireEvent.change(input, { target: { value: "Gh" } });
    expect(screen.getByRole("option", { name: /GHS/ })).toBeTruthy();
    expect(screen.queryByRole("option", { name: /NGN/ })).toBeNull();
  });

  it("supports remote search when filterOption is false", () => {
    const onSearchChange = vi.fn<(query: string) => void>();
    render(
      <Combobox
        aria-label="Currency"
        options={CURRENCIES}
        filterOption={false}
        onSearchChange={onSearchChange}
        defaultOpen
      />
    );
    fireEvent.change(screen.getByRole("combobox", { name: "Currency" }), {
      target: { value: "remote" },
    });
    expect(onSearchChange).toHaveBeenCalledWith("remote");
    expect(screen.getByRole("option", { name: /NGN/ })).toBeTruthy();
  });

  it("selects an option from the dropdown", () => {
    const onValueChange = vi.fn<(value: ComboboxValue) => void>();
    render(
      <Combobox
        aria-label="Currency"
        options={CURRENCIES}
        onValueChange={onValueChange}
        defaultOpen
      />
    );
    fireEvent.click(screen.getByRole("option", { name: /KES/ }));
    expect(onValueChange).toHaveBeenCalledWith("KES");
  });

  it("inherits compact density from ConfigProvider", () => {
    render(
      <ConfigProvider locale={enUS} density="compact">
        <Combobox aria-label="Currency" options={CURRENCIES} />
      </ConfigProvider>
    );
    const root = screen.getByRole("combobox", { name: "Currency" }).closest("[data-slot='combobox']");
    expect(root?.getAttribute("data-size")).toBe("sm");
  });

  it("calls onLoadMore when hasMore is enabled", () => {
    const onLoadMore = vi.fn();
    const observe = vi.fn();
    const disconnect = vi.fn();
    class FakeIO {
      constructor(cb: IntersectionObserverCallback) {
        queueMicrotask(() => {
          cb(
            [{ isIntersecting: true } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver
          );
        });
      }
      observe = observe;
      unobserve = vi.fn();
      disconnect = disconnect;
      takeRecords = () => [];
      root = null;
      rootMargin = "";
      thresholds = [];
    }
    vi.stubGlobal("IntersectionObserver", FakeIO);

    render(
      <Combobox
        aria-label="Currency"
        options={CURRENCIES}
        hasMore
        onLoadMore={onLoadMore}
        defaultOpen
      />
    );

    return Promise.resolve().then(() => {
      expect(document.querySelector('[data-slot="combobox-load-more"]')).toBeTruthy();
      expect(onLoadMore).toHaveBeenCalled();
      vi.unstubAllGlobals();
    });
  });
});
