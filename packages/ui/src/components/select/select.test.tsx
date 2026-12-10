import { createRef } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { ConfigProvider } from "../../config/config-provider";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
} from "./index";

afterEach(() => {
  cleanup();
});

describe("Select", () => {
  it("resolves defaultValue label before popup opens and allows selecting a new option", async () => {
    const onValueChange = vi.fn<(value: string) => void>();

    render(
      <Select defaultValue="ngn" onValueChange={onValueChange}>
        <SelectTrigger aria-label="Currency" />
        <SelectContent>
          <SelectItem value="ngn">NGN - Nigerian Naira</SelectItem>
          <SelectItem value="usd">USD - US Dollar</SelectItem>
          <SelectItem value="ghs" disabled>
            GHS - Ghanaian Cedi
          </SelectItem>
        </SelectContent>
      </Select>
    );

    const trigger = screen.getByRole("combobox", { name: "Currency" });
    expect(trigger.textContent).toContain("NGN - Nigerian Naira");
    expect(trigger.dataset.variant).toBe("outline");
    expect(trigger.dataset.size).toBe("md");

    await act(async () => {
      fireEvent.click(trigger);
    });
    const usdOption = await screen.findByRole("option", { name: "USD - US Dollar" });
    await act(async () => {
      fireEvent.pointerDown(usdOption);
      fireEvent.pointerUp(usdOption);
      fireEvent.click(usdOption);
    });

    expect(onValueChange).toHaveBeenCalledWith("usd");
    expect(trigger.textContent).toContain("USD - US Dollar");
  });

  it("inherits compact density and supports error state", () => {
    const ref = createRef<HTMLButtonElement>();

    render(
      <ConfigProvider density="compact">
        <Select>
          <SelectTrigger ref={ref} aria-label="Country" error="Country is required" />
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Africa</SelectLabel>
              <SelectItem value="ng">Nigeria</SelectItem>
              <SelectSeparator />
              <SelectItem value="gh">Ghana</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </ConfigProvider>
    );

    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current?.dataset.size).toBe("sm");
    expect(ref.current?.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Country is required")).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Select defaultValue="ngn">
        <SelectTrigger aria-label="Settlement currency" />
        <SelectContent>
          <SelectItem value="ngn">NGN</SelectItem>
          <SelectItem value="usd">USD</SelectItem>
        </SelectContent>
      </Select>
    );

    await expectNoA11yViolations(container);
  });
});
