import { createRef, useState } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  type ComboboxItemData,
} from "./index";

afterEach(() => {
  cleanup();
});

const CURRENCIES = [
  { value: "ngn", label: "NGN - Nigerian Naira" },
  { value: "usd", label: "USD - US Dollar" },
  { value: "eur", label: "EUR - Euro" },
];

describe("Combobox", () => {
  it("filters items as the user types and selects an option", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    const ref = createRef<HTMLInputElement>();

    render(
      <Combobox items={CURRENCIES} onValueChange={onValueChange}>
        <ComboboxInput ref={ref} aria-label="Currency" clearable />
        <ComboboxContent>
          <ComboboxEmpty>No currency found</ComboboxEmpty>
          <ComboboxList>
            {(item) => {
              const obj = typeof item === "string" ? { value: item, label: item } : item;
              return (
                <ComboboxItem key={obj.value} value={obj.value}>
                  {obj.label}
                </ComboboxItem>
              );
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    const input = screen.getByRole("combobox", { name: "Currency" });
    await act(async () => {
      input.focus();
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.change(input, { target: { value: "Dollar" } });
    });

    const usdOption = await screen.findByRole("option", { name: "USD - US Dollar" });
    expect(screen.queryByRole("option", { name: "EUR - Euro" })).toBeNull();

    await act(async () => {
      fireEvent.click(usdOption);
    });
    expect(onValueChange).toHaveBeenCalledWith("usd");
  });

  it("supports multiple selection with chips and create option", async () => {
    function MultiHarness() {
      const [items, setItems] = useState<ComboboxItemData[]>(["NGN", "USD"]);
      const [values, setValues] = useState<string[]>(["NGN"]);

      return (
        <ConfigProvider density="compact">
          <Combobox
            multiple
            items={items}
            value={values}
            onValueChange={setValues}
            onCreate={(query) => {
              setItems((prev) => [...prev, query]);
              return query;
            }}
          >
            <ComboboxChips aria-label="Currencies" clearable />
            <ComboboxContent>
              <ComboboxEmpty />
              <ComboboxList>
                {(item) => {
                  const val = typeof item === "string" ? item : item.value;
                  return (
                    <ComboboxItem key={val} value={val}>
                      {val}
                    </ComboboxItem>
                  );
                }}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </ConfigProvider>
      );
    }

    render(<MultiHarness />);

    const chips = document.querySelector('[data-slot="combobox-chips"]') as HTMLElement;
    expect(chips.dataset.size).toBe("sm");
    expect(screen.getByText("NGN")).toBeTruthy();

    const input = screen.getByRole("combobox", { name: "Currencies" });
    await act(async () => {
      input.focus();
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.change(input, { target: { value: "KES" } });
    });

    const createOption = await screen.findByRole("option", { name: /KES/ });
    await act(async () => {
      fireEvent.click(createOption);
    });
    expect(screen.getByText("KES")).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Combobox items={CURRENCIES} defaultValue="ngn">
        <ComboboxInput aria-label="Settlement currency" />
        <ComboboxContent>
          <ComboboxEmpty />
          <ComboboxList>
            {(item) => {
              const obj = typeof item === "string" ? { value: item, label: item } : item;
              return (
                <ComboboxItem key={obj.value} value={obj.value}>
                  {obj.label}
                </ComboboxItem>
              );
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );

    await expectNoA11yViolations(container);
  });
});
